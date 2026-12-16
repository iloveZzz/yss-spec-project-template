<script setup lang="ts">
import { BedDouble, Building2, ShieldCheck, UsersRound } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { clinical as record } from './records'
defineProps<{ doctor: boolean }>()
defineEmits<{ open: [] }>()
</script>
<template>
  <div class="casebox">
    <div class="row">
      <UsersRound :size="16" /><b>{{ doctor ? '主管医生' : '超级管理员' }}</b
      ><span class="count">就诊记录 · 按患者分组</span>
    </div>
  </div>
  <section class="casebox">
    <div class="row">
      <span class="initial">张</span><b>张建国</b><small>PA20260001 · 男 · 64岁</small
      ><span class="push" /><span class="tag"><Building2 :size="14" /> 安贞吉林 · JL-ZY-20261201</span>
    </div>
    <article class="em-visit-card">
      <div class="row">
        <BedDouble :size="18" color="#2860cc" /><Button
          variant="link"
          :aria-label="'打开就诊详情：' + record.title"
          @click="$emit('open')"
          >{{ record.title }}</Button
        ><span class="tag">{{ record.stage }}</span>
      </div>
      <p class="count">安贞吉林 · 心外科 · {{ record.id }}</p>
      <div class="row">
        <span class="tag amber">术前停留 14h</span><span>{{ doctor ? '主管医生' : '管理员代管' }}</span
        ><span>{{ record.doctor }}</span>
      </div>
      <template v-if="doctor"
        ><div class="count">会诊 1　·　{{ record.contact }}</div>
        <p>{{ record.diagnosis }}</p></template
      >
      <div v-else class="guard">
        <ShieldCheck :size="18" /><b>管理员代管 · 病历正文已隐藏</b>
        <p>未获临床授权，仅可调整团队与更换主管</p>
      </div>
      <Button variant="link" @click="$emit('open')">↗ 点击查看详情</Button>
    </article>
  </section>
</template>
