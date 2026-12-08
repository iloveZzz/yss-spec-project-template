package com.yss.excel.mvc.annotation;

import java.lang.annotation.*;

/**
 * 导入Excel注解
 * 用于Controller方法参数，将上传的Excel文件解析为List对象
 *
 * @author daomingzhu
 * @date 2024-01-13
 */
@Target(ElementType.PARAMETER)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RequestExcel {

    /**
     * 严格导入选取的 multipart 文件字段。
     */
    String fileName() default "file";

    /**
     * 严格导入是否忽略工作表中的空行。
     */
    boolean ignoreEmptyRow() default true;
    boolean throwErrorData() default false;

    /**
     * 校验上传文件的原始文件名（正则表达式）
     * 如果不匹配则抛出异常
     */
    String matchFilePattern() default "";

    /**
     * 按指定文件字段、固定表头、请求总量和声明的校验组导入。
     */
    boolean strict() default false;

    /**
     * 严格导入允许缺省的末尾列，使用 DTO 字段名。
     */
    String[] optionalColumns() default {};
}
