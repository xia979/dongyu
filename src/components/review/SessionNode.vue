<script setup>
/**
 * 文件职责：三层会话树节点（递归渲染，子会话最多三层）。
 */
defineProps({
  nodes: { type: Array, default: () => [] },
  currentId: { type: String, default: '' },
})
const emit = defineEmits(['select', 'split'])
</script>

<template>
  <ul class="sess-tree">
    <li v-for="n in nodes" :key="n.conversation_id" class="sess-node">
      <div class="node" :class="[{ on: n.conversation_id === currentId }, `lv${n.depth}`]" @click="emit('select', n)">
        <span class="dot" :class="n.status === 'DONE' ? 'n' : 'b'" />
        <span class="name">{{ n.title }}</span>
        <span v-if="n.summary" class="chip n">已归并</span>
        <span class="cnt">{{ n.depth }} 层</span>
      </div>
      <div v-if="n.summary" class="mini" style="padding-left: 36px">归并摘要：{{ n.summary }}</div>
      <button v-if="n.depth < 3" class="btn sm sess-split" @click="emit('split', n)">拆分</button>
      <SessionNode v-if="n.children?.length" :nodes="n.children" :current-id="currentId" @select="emit('select', $event)" @split="emit('split', $event)" />
    </li>
  </ul>
</template>

<style scoped>
.sess-tree {
  list-style: none;
  margin: 0;
  padding: 0;
}
.sess-node {
  padding: 2px 0;
}
.sess-node .sess-tree {
  padding-left: 20px;
}
.sess-split {
  margin: 2px 0 4px 28px;
}
.node.lv2 {
  padding-left: 22px;
}
.node.lv3 {
  padding-left: 40px;
}
</style>
