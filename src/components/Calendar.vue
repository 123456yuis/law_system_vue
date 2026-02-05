<script lang="ts" setup>
import { ref } from 'vue'
const value = ref(new Date())
</script>

<template>
    <el-calendar v-model="value" class="calendar" />
</template>

<style lang="scss">
.calendar {
    background: url('@/assets/whiteBack.jpg');
}
</style>