<script setup>
/**
 * 文件职责：开关（v-model 布尔）。
 */
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue', 'change'])

function toggle() {
  if (props.disabled) return
  const next = !props.modelValue
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<template>
  <button
    type="button"
    class="app-switch"
    :class="{ 'is-on': modelValue, 'is-disabled': disabled }"
    role="switch"
    :aria-checked="modelValue"
    @click="toggle"
  >
    <span class="app-switch__thumb" />
  </button>
</template>

<style scoped>
.app-switch {
  position: relative;
  width: 42px;
  height: 24px;
  padding: 0;
  background: var(--line-1);
  border: none;
  border-radius: 999px;
  transition: background-color 0.25s;
}
.app-switch.is-on {
  background: var(--brand);
}
.app-switch.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.app-switch__thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.25s;
  box-shadow: var(--shadow-1);
}
.app-switch.is-on .app-switch__thumb {
  transform: translateX(18px);
}
</style>
