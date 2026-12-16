<script setup lang="ts">
import { computed, ref } from 'vue'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import RecordFields from './kit/RecordFields.vue'
import { type Visit, stages } from './records'
const props = defineProps<{ record: Visit; inline?: boolean }>()
const tabs = computed(() =>
  props.inline ? ['就诊详情', '管理团队', '会诊意见'] : ['就诊详情', '管理团队', '会诊', '医疗资料'],
)
const progression = computed(() =>
  props.record.id === 'JR0005' ? ['待接诊/待服务', '服务中', '结束'] : stages,
)
const tab = ref('就诊详情')
</script>
<template>
  <div class="visit-pane">
    <div v-if="inline" class="summary">
      <h2>{{ record.title }}</h2>
      {{ record.name }} · {{ record.id }}
    </div>
    <RecordFields
      v-else
      :items="{
        患者姓名: record.name + ' ' + record.patient,
        诊疗阶段: record.stage + ' · ' + record.status,
        主管医生: '员工甲',
        挂接联系人: record.contact,
      }"
    />
    <div class="ribbon">
      <div
        v-for="(name, i) in progression"
        :key="name"
        :class="{ past: i < progression.indexOf(record.stage), current: name === record.stage }"
      >
        {{ name }}
      </div>
    </div>
    <Tabs v-model="tab">
      <TabsList
        ><TabsTrigger v-for="name in tabs" :key="name" :value="name">{{ name }}</TabsTrigger></TabsList
      >
      <TabsContent value="就诊详情">
        <h3>诊疗信息</h3>
        <RecordFields
          :items="{
            基本名称: record.title,
            诊疗阶段: record.stage,
            实际就诊时间: '—',
            就诊医院: '—',
            住院科室: record.area,
            住院日期: record.date,
            手术日期: record.id === 'JR0001' ? '2026-11-07' : '—',
            手术名称: record.id === 'JR0001' ? '手术资料待补录' : '—',
            主刀医生: '—',
          }"
        />
        <h3>系统信息</h3>
        <RecordFields
          :items="{
            主管医生: '员工甲',
            挂接联系人: record.contact,
            记录编号: record.id,
            录入模板: record.id === 'JR0005' ? '门诊/陪诊/通用服务' : '住院模板',
          }"
        />
      </TabsContent>
      <TabsContent value="管理团队"
        ><h3>管理团队</h3>
        <RecordFields :items="{ 主管医生: '员工甲', 就诊记录: record.id }"
      /></TabsContent>
      <TabsContent :value="inline ? '会诊意见' : '会诊'"
        ><h3>本次会诊意见</h3>
        <p class="empty">暂无会诊意见</p></TabsContent
      >
      <TabsContent value="医疗资料"
        ><h3>医疗资料</h3>
        <span class="tag">待核对资料</span>　{{
          record.id === 'JR0001' ? '1 份 · 归属待核对' : '暂无关联资料'
        }}</TabsContent
      >
    </Tabs>
  </div>
</template>
