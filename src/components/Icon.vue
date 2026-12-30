<script setup>
/**
 * 文件职责：Lucide 图标统一封装（name → 组件映射，统一尺寸与描边）。
 */
import {
  Home,
  MessageCircle,
  MessageSquare,
  ListTodo,
  BookOpen,
  FolderOpen,
  FileText,
  GitBranch,
  Network,
  TrendingDown,
  CalendarDays,
  CheckCircle,
  Files,
  Sun,
  Moon,
  PanelLeft,
  PanelRight,
  PenLine,
  ChevronRight,
  ChevronLeft,
} from 'lucide-vue-next'

const ICONS = {
  home: Home,
  'message-circle': MessageCircle,
  'message-square': MessageSquare,
  'list-todo': ListTodo,
  'book-open': BookOpen,
  'folder-open': FolderOpen,
  'file-text': FileText,
  'git-branch': GitBranch,
  network: Network,
  'trending-down': TrendingDown,
  'calendar-days': CalendarDays,
  'check-circle': CheckCircle,
  files: Files,
  sun: Sun,
  moon: Moon,
  'panel-left': PanelLeft,
  'panel-right': PanelRight,
  'pen-line': PenLine,
  'chevron-right': ChevronRight,
  'chevron-left': ChevronLeft,
}

defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 16 },
  strokeWidth: { type: Number, default: 2 },
})
</script>

<template>
  <component :is="ICONS[name] || null" :size="size" :stroke-width="strokeWidth" />
</template>
