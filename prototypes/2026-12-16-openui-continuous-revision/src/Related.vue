<script setup lang="ts">
import { computed } from 'vue'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import RecordFields from './kit/RecordFields.vue'
import { people, visits, contacts } from './records'
import VisitInfo from './VisitInfo.vue'
const props = defineProps<{ id: string; state: { tab: string; visit: string; detail: string } }>()
const contact = contacts.find((x) => x.id === props.id)
const patient = people.find((x) => x.id === props.id)
const first = contact ? '联系人资料' : '患者详情'
const group = computed(() =>
  people.filter((p) => (patient ? p.id === patient.id : p.contact === contact?.name)),
)
const records = computed(() => visits.filter((v) => group.value.some((p) => p.id === v.patient)))
const chosen = computed(() => records.value.find((r) => r.id === props.state.visit) ?? records.value[0])
function choose(id: string) {
  props.state.visit = id
  props.state.detail = '就诊详情'
}
const tab = computed({ get: () => props.state.tab || first, set: (v: string) => (props.state.tab = v) })
</script>
<template>
  <div class="summary">
    <div class="row">
      <span class="initial">{{ patient?.name.slice(-1) ?? contact?.name.slice(-1) }}</span><span
        class="tag"
        >{{ patient ? '档案编号 ' + patient.id : contact?.type }}</span
      ><span class="tag green">{{ patient?.tag || contact?.state || '已建档' }}</span>
    </div>
    <RecordFields
      v-if="patient"
      :items="{
        本人电话: patient.id === 'PA0001' ? '13800000011' : '—',
        归属联系人: patient.contact,
        主管医生: patient.owner,
        联系人负责人: '员工甲',
      }"
    />
    <RecordFields
      v-if="contact"
      :items="{ 电话: contact.phone, 跟进状态: contact.state, 负责人: contact.owner, 协作成员: '—' }"
    />
  </div>
  <Tabs v-model="tab">
    <TabsList
      ><TabsTrigger :value="first">{{ first }}</TabsTrigger
      ><TabsTrigger value="就诊记录">就诊记录</TabsTrigger
      ><TabsTrigger v-if="patient" value="联系人资料">联系人资料</TabsTrigger></TabsList
    >
    <TabsContent :value="first">
      <h3>基本信息</h3>
      <RecordFields
        v-if="patient"
        :items="{
          患者姓名: patient.name,
          性别: patient.gender,
          档案编号: patient.id,
          归属联系人: patient.contact,
        }"
      />
      <RecordFields
        v-if="contact"
        :items="{
          联系人姓名: contact.name,
          联系人类型: contact.type,
          跟进人: contact.owner,
          联系方式: contact.phone,
        }"
      />
    </TabsContent>
    <TabsContent v-if="patient" value="联系人资料"
      ><h3>联系人资料</h3>
      <RecordFields :items="{ 联系人姓名: patient.contact, 跟进人: '员工甲' }"
    /></TabsContent>
    <TabsContent value="就诊记录">
      <div class="row summary-heading">
        <b>就诊记录 ({{ records.length }})</b><span class="tag" v-if="patient">单次详情</span>
      </div>
      <div class="linked">
        <div class="choices">
          <section v-for="person in group" :key="person.id">
            <p v-if="contact">
              <strong>{{ person.name }}</strong>　{{ person.id }}
            </p>
            <Button
              v-for="v in records.filter((r) => r.patient === person.id)"
              :key="v.id"
              variant="ghost"
              :aria-pressed="chosen.id === v.id"
              @click="choose(v.id)"
            >
              <b>{{ v.title }}</b><small v-if="patient">{{ v.id }} · {{ v.date }}</small
              ><span
                ><small v-if="patient">{{ v.stage }}　</small
                ><span class="tag" :class="{ green: v.status === '已出院' }">{{ v.status }}</span></span
              >
            </Button>
            <small v-if="!records.some((r) => r.patient === person.id)">暂无可查看的就诊记录</small>
          </section>
        </div>
        <VisitInfo v-if="chosen" :key="chosen.id" :record="chosen" v-model="state.detail" inline />
      </div>
    </TabsContent>
  </Tabs>
</template>
