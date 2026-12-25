<script setup lang="ts">
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { type Schema, applicable, available } from './fields'
import ChoiceGroup from './ChoiceGroup.vue'
import SingleSelect from './SingleSelect.vue'
import ClearField from './ClearField.vue'
defineProps<{
  schema: Schema
  display?: (key: string, value: string) => string
  groups: string[][]
  double: boolean
  values: Record<string, string>
  errors: Record<string, string>
  prefix: string
}>()
defineEmits<{ change: [key: string, value: string] }>()
</script>
<template>
  <div v-for="(group, i) in groups" :key="i" class="field-group" :class="{ double }">
    <div
      v-for="key in group.filter((k) => applicable(schema, k, values))"
      :key="key"
      :class="{ span: schema.properties[key]['x-widget'] === 'textarea' }"
    >
      <Label :for="prefix + key"
        >{{ schema.properties[key].title }}
        <span v-if="schema.required.includes(key)" class="required">*</span></Label
      >
      <ChoiceGroup
        v-if="schema.properties[key].items"
        :id="prefix + key"
        :label="schema.properties[key].title"
        :options="available(schema, key, values)"
        :model-value="values[key] ?? ''"
        :display="display ? (v) => display!(key, v) : undefined"
        @change="(v) => $emit('change', key, v)"
      />
      <SingleSelect
        :error="errors[key]"
        v-else-if="schema.properties[key].oneOf"
        :id="prefix + key"
        :label="schema.properties[key].title"
        :options="available(schema, key, values).map((o) => ({ label: o.title, value: o.const }))"
        :model-value="values[key] ?? ''"
        :placeholder="
          display?.(key, values[key]) || schema.properties[key]['x-ui']?.placeholder || '请选择'
        "
        @update:model-value="(v) => $emit('change', key, v)"
      />
      <ClearField
        v-else
        :label="schema.properties[key].title"
        :model-value="values[key] ?? ''"
        @update:model-value="(v) => $emit('change', key, v)"
      >
        <component
          :is="schema.properties[key]['x-widget'] === 'textarea' ? Textarea : Input"
          :id="prefix + key"
          :type="schema.properties[key]['x-widget'] === 'date' ? 'date' : undefined"
          :inputmode="schema.properties[key]['x-widget'] === 'money' ? 'decimal' : undefined"
          :aria-required="schema.required.includes(key)"
          :aria-invalid="!!errors[key]"
          :aria-describedby="errors[key] ? prefix + key + '-error' : undefined"
          :model-value="values[key] ?? ''"
          :placeholder="
            schema.properties[key]['x-ui']?.placeholder ?? '请输入' + schema.properties[key].title
          "
          @update:model-value="(v: string | number) => $emit('change', key, String(v))"
        />
      </ClearField>
      <p v-if="errors[key]" :id="prefix + key + '-error'" class="required" role="alert">
        {{ errors[key] }}
      </p>
    </div>
  </div>
</template>
<style scoped>
.field-group {
  display: grid;
  gap: var(--oui-gap, 16px);
  margin-top: var(--oui-gap, 18px);
  grid-template-columns: minmax(0, 1fr);
}
.field-group + .field-group {
  border-top: 1px solid var(--yss-colors-border);
  padding-top: 16px;
}
.field-group label {
  margin: 0 0 var(--oui-label-gap, 8px);
}
.required {
  color: var(--yss-colors-error-text);
}
.span {
  grid-column: 1/-1;
}
@media (min-width: 600px) {
  .double {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
