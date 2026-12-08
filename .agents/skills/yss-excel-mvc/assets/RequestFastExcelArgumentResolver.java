package com.yss.excel.mvc.handler;

import com.yss.excel.mvc.annotation.RequestExcel;
import com.yss.excel.mvc.config.ExcelMvcProperties;
import com.yss.excel.mvc.exception.ExcelDataValidationException;
import com.yss.excel.mvc.exception.ExcelRowLocation;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ElementKind;
import jakarta.validation.Path;
import jakarta.validation.Valid;
import jakarta.validation.Validator;
import jakarta.validation.groups.Default;
import lombok.Setter;
import org.apache.fesod.sheet.annotation.ExcelProperty;
import org.springframework.cglib.beans.BeanMap;
import org.springframework.core.MethodParameter;
import org.springframework.http.HttpStatus;
import org.springframework.util.StringUtils;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.validation.ObjectError;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

import java.lang.reflect.AnnotatedParameterizedType;
import java.lang.reflect.Field;
import java.lang.reflect.ParameterizedType;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.StringJoiner;

import static com.yss.excel.mvc.handler.ExcelImportTemplate.ERROR_FIELD;
import static com.yss.excel.mvc.handler.ExcelImportTemplate.ERROR_HEADER;

/** Resolves workbook rows before the controller can call its business service. */
public class RequestFastExcelArgumentResolver implements HandlerMethodArgumentResolver {
    private static final Comparator<ConstraintViolation<Object>> VIOLATION_ORDER =
            Comparator.comparing((ConstraintViolation<Object> violation) -> violation.getPropertyPath().toString())
                    .thenComparing(violation -> violation.getConstraintDescriptor()
                            .getAnnotation().annotationType().getSimpleName())
                    .thenComparing(ConstraintViolation::getMessage);

    private final ExcelMvcProperties properties;

    public RequestFastExcelArgumentResolver(ExcelMvcProperties properties) {
        this.properties = properties;
    }

    @Setter
    private Validator validator;

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return parameter.hasParameterAnnotation(RequestExcel.class);
    }

    @Override
    public Object resolveArgument(MethodParameter parameter, ModelAndViewContainer mavContainer,
            NativeWebRequest webRequest, WebDataBinderFactory binderFactory) throws Exception {
        RequestExcel options = parameter.getParameterAnnotation(RequestExcel.class);
        HttpServletRequest request = webRequest.getNativeRequest(HttpServletRequest.class);
        if (options == null || request == null) {
            throw new IllegalStateException("Excel argument resolution requires an annotated HTTP request");
        }

        Class<?>[] groups = validationGroups(parameter, options.strict());
        requireValidator(groups);
        Class<?> rowType = options.strict() ? strictRowType(parameter, options) : legacyRowType(parameter);
        ExcelImportTemplate template = options.strict() ? ExcelImportTemplate.from(rowType, options.optionalColumns()) : null;
        ExcelWorkbookReader reader = rowType == null ? null : new ExcelWorkbookReader(rowType, template, options, properties);
        new ExcelUpload(options, properties).read(request, reader);
        if (reader == null) {
            return List.of();
        }
        validate(groups, options.throwErrorData(), reader.rows(), rowType, template, reader.locations());
        return reader.rows();
    }

    private static Class<?> strictRowType(MethodParameter parameter, RequestExcel options) {
        if (!StringUtils.hasText(options.fileName())) {
            throw new IllegalStateException("Strict Excel import requires a file field name");
        }
        if (parameter.getParameterType() != List.class
                || !(parameter.getGenericParameterType() instanceof ParameterizedType type)
                || !(type.getActualTypeArguments()[0] instanceof Class<?> rowType)) {
            throw new IllegalStateException("Strict Excel import requires List<T> of a concrete row type");
        }
        long excelParameters = Arrays.stream(parameter.getExecutable().getParameters())
                .filter(candidate -> candidate.isAnnotationPresent(RequestExcel.class)).count();
        if (excelParameters > 1) {
            throw new IllegalStateException("Strict Excel import requires a single Excel parameter");
        }

        var declaredType = parameter.getParameter().getAnnotatedType();
        if (parameter.hasParameterAnnotation(Valid.class) || declaredType.isAnnotationPresent(Valid.class)
                || (declaredType instanceof AnnotatedParameterizedType annotated
                && annotated.getAnnotatedActualTypeArguments()[0].isAnnotationPresent(Valid.class))) {
            throw new IllegalStateException("Use @Validated to specify groups for strict Excel import");
        }
        return rowType;
    }

    private static Class<?> legacyRowType(MethodParameter parameter) {
        if (parameter.getGenericParameterType() instanceof ParameterizedType type
                && type.getActualTypeArguments().length > 0) {
            return (Class<?>) type.getActualTypeArguments()[0];
        }
        return null;
    }

    void validateIfApplicable(MethodParameter parameter, Boolean throwErrorData, List<?> list) throws BindException {
        Class<?>[] groups = validationGroups(parameter, false);
        requireValidator(groups);
        if (groups != null && list != null && !list.isEmpty()) {
            validate(groups, Boolean.TRUE.equals(throwErrorData), list, legacyRowType(parameter), null, null);
        }
    }

    private void validate(Class<?>[] groups, boolean throwErrorData, List<?> rows, Class<?> rowType,
            ExcelImportTemplate template, List<ExcelRowLocation> locations) throws BindException {
        if (groups == null || rows.isEmpty()) {
            return;
        }

        BeanPropertyBindingResult binding = new BeanPropertyBindingResult(new ImportRows(rows), "excelImport");
        Map<String, String> headers = throwErrorData
                ? (template == null ? legacyErrorHeaders(rowType) : template.errorHeaders()) : Map.of();
        List<Map<String, Object>> errorRows = new ArrayList<>();
        List<ExcelRowLocation> errorLocations = locations == null ? null : new ArrayList<>();
        int remaining = template == null ? Integer.MAX_VALUE : properties.getMaxValidationErrors();
        boolean truncated = false;
        for (int index = 0; index < rows.size(); index++) {
            Object row = rows.get(index);
            Set<ConstraintViolation<Object>> violations = validator.validate(row, groups);
            if (violations.isEmpty()) {
                continue;
            }
            if (remaining == 0) {
                truncated = true;
                break;
            }
            List<ConstraintViolation<Object>> ordered = new ArrayList<>(violations);
            ordered.sort(VIOLATION_ORDER);
            int count = Math.min(remaining, ordered.size());
            List<ConstraintViolation<Object>> reported = ordered.subList(0, count);
            if (throwErrorData) {
                errorRows.add(errorRow(row, headers, reported, template != null));
                if (locations != null) {
                    errorLocations.add(locations.get(index));
                }
            } else {
                for (ConstraintViolation<Object> violation : reported) {
                    addBindingError(binding, index, violation);
                }
            }
            remaining -= count;
            if (count < ordered.size()) {
                truncated = true;
                break;
            }
        }

        if (!errorRows.isEmpty()) {
            throw new ExcelDataValidationException(headers, errorRows, errorLocations,
                    template == null ? null : truncated);
        }
        if (binding.hasErrors()) {
            throw new WorkbookBindException(binding);
        }
    }

    private static Map<String, String> legacyErrorHeaders(Class<?> rowType) {
        Map<String, String> headers = new LinkedHashMap<>();
        if (rowType != null) {
            for (Field field : rowType.getDeclaredFields()) {
                ExcelProperty property = field.getAnnotation(ExcelProperty.class);
                headers.put(field.getName(),
                        property != null && property.value().length > 0 ? property.value()[0] : field.getName());
            }
            headers.put(ERROR_FIELD, ERROR_HEADER);
        }
        return headers;
    }

    private static Map<String, Object> errorRow(Object row, Map<String, String> headers,
            List<ConstraintViolation<Object>> violations, boolean strict) {
        Map<?, ?> values = BeanMap.create(row);
        Map<String, Object> result = new LinkedHashMap<>();
        if (strict) {
            for (String property : headers.keySet()) {
                if (!ERROR_FIELD.equals(property)) {
                    result.put(property, values.get(property));
                }
            }
        } else {
            values.forEach((property, value) -> result.put((String) property, value));
        }
        StringJoiner message = new StringJoiner("; ");
        for (ConstraintViolation<Object> violation : violations) {
            String property = violation.getPropertyPath().toString();
            message.add(headers.getOrDefault(property, property) + violation.getMessage());
        }
        result.put(ERROR_FIELD, message.toString());
        return result;
    }

    private static void addBindingError(BeanPropertyBindingResult binding, int rowIndex,
            ConstraintViolation<Object> violation) {
        String rowPath = "rows[" + rowIndex + "]";
        String propertyPath = propertyPath(violation.getPropertyPath());
        String[] codes = {violation.getConstraintDescriptor().getAnnotation().annotationType().getSimpleName()};
        if (propertyPath.isEmpty()) {
            binding.addError(new ObjectError(rowPath, codes, null, violation.getMessage()));
        } else {
            binding.addError(new FieldError("excelImport", rowPath + "." + propertyPath,
                    null, false, codes, null, violation.getMessage()));
        }
    }

    private void requireValidator(Class<?>[] groups) {
        if (groups != null && validator == null) {
            throw new IllegalStateException("Excel validation requires a Jakarta Validator bean");
        }
    }

    private static Class<?>[] validationGroups(MethodParameter parameter, boolean strict) {
        Validated validated = parameter.getParameterAnnotation(Validated.class);
        if (validated != null) {
            return validated.value().length == 0 ? new Class<?>[]{Default.class} : validated.value();
        }
        return strict || parameter.hasParameterAnnotation(Valid.class) ? new Class<?>[]{Default.class} : null;
    }

    private static String propertyPath(Path propertyPath) {
        StringBuilder result = new StringBuilder();
        for (Path.Node node : propertyPath) {
            if (node.isInIterable()) {
                result.append('[');
                if (node.getIndex() != null) {
                    result.append(node.getIndex());
                } else if (node.getKey() != null) {
                    result.append(node.getKey());
                }
                result.append(']');
            }
            if (node.getKind() == ElementKind.CONTAINER_ELEMENT) {
                Path.ContainerElementNode containerNode = node.as(Path.ContainerElementNode.class);
                if (containerNode.getContainerClass() != null
                        && Map.class.isAssignableFrom(containerNode.getContainerClass())
                        && Integer.valueOf(0).equals(containerNode.getTypeArgumentIndex())) {
                    result.append(".<key>");
                }
            } else if (node.getName() != null) {
                if (result.length() > 0) {
                    result.append('.');
                }
                result.append(node.getName());
            }
        }
        return result.toString();
    }

    /** Binding resolves the row path without copying imported input into FieldError.rejectedValue. */
    private static final class ImportRows {
        private final List<?> rows;

        private ImportRows(List<?> rows) {
            this.rows = rows;
        }

        public List<?> getRows() {
            return rows;
        }
    }

    @ResponseStatus(HttpStatus.BAD_REQUEST)
    private static final class WorkbookBindException extends BindException {
        private WorkbookBindException(BeanPropertyBindingResult binding) {
            super(binding);
        }
    }
}
