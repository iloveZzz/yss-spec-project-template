<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import RecordFields from './kit/RecordFields.vue'
import { clinical as v } from './records'
defineProps<{ doctor: boolean }>()
</script>
<template>
  <div class="summary">
    <div class="row">
      <span class="tag">{{ v.id }}</span
      ><span>{{ v.hospital }} · 心外科</span><span class="tag amber">术前停留 14h</span>
    </div>
    <RecordFields
      :items="{
        就诊名称: v.title,
        主管医生: v.doctor + ' · 会诊 1',
        就诊时主要联系人: doctor ? v.contact : '已隐藏',
        当前权限: doctor ? '主管医生（本次就诊主责）' : '管理员代管（仅调整团队，无病历权限）',
      }"
    />
  </div>
  <div class="ribbon">
    <div class="past">住院</div>
    <div class="current">术前检查</div>
    <div>手术</div>
    <div>随访中</div>
    <div>出院 / 结案</div>
  </div>
  <Tabs default-value="就诊详情">
    <TabsList
      ><TabsTrigger
        v-for="t in doctor
          ? ['就诊详情', '随访 (0)', '管理团队 (2)', '会诊 (1)', '医疗资料 (1 份待核)']
          : ['就诊详情', '管理团队 (2)']"
        :key="t"
        :value="t"
        >{{ t }}</TabsTrigger
      ></TabsList
    >
    <TabsContent value="就诊详情">
      <template v-if="doctor">
        <h3>诊疗信息</h3>
        <RecordFields
          :items="{
            就诊院区: v.hospital,
            就诊科室: '心外科',
            出院日期: '尚未出院',
            入院日期: '2026-12-08',
            手术信息: '冠脉搭桥术前评估',
            临床诊断: v.diagnosis,
            出院小结: '尚未填写',
          }"
        />
        <h3>核心病史摘要</h3>
        <RecordFields :items="{ 各院病案号: 'AZ-MZ-20250981 · JL-ZY-20261201', 过敏史: '未填写' }" />
      </template>
      <template v-else>
        <div class="guard">
          <b>管理员代管 · 病历正文已隐藏</b>
          <p>您未获得本次就诊的临床查看权限，仅可代管团队与更换主管。</p>
        </div>
        <h3>随访简报</h3>
        <RecordFields
          :items="{
            就诊院区: v.hospital,
            就诊科室: '心外科',
            出院日期: '尚未出院',
            随访进度: '待执行 0 项',
          }"
        />
      </template>
    </TabsContent>
    <TabsContent value="管理团队 (2)"
      ><h3>管理团队</h3>
      <RecordFields :items="{ 主管医生: v.doctor, 会诊医生: '王致远' }"
    /></TabsContent>
    <template v-if="doctor">
      <TabsContent value="随访 (0)"><p class="empty">暂无随访记录</p></TabsContent>
      <TabsContent value="会诊 (1)"
        ><h3>会诊意见</h3>
        王致远 · 已参与本次会诊</TabsContent
      >
      <TabsContent value="医疗资料 (1 份待核)"
        ><h3>医疗资料</h3>
        1 份待核对资料</TabsContent
      >
    </template>
  </Tabs>
</template>
