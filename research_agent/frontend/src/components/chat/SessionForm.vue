<!--会话表单组件 -->
<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="400px"
    :before-close="handleClose"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
      <el-form-item label="会话标题" prop="title">
        <el-input
          v-model="form.title"
          placeholder="请输入会话标题"
          maxlength="50"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleSubmit">
          确认
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from "vue";
import type { FormInstance, FormRules } from "element-plus";
import { useChatStore } from "@/stores/chat";
import type { SessionCreate, SessionUpdate, ChatSession } from "@/types/chat";

interface Props {
  modelValue: boolean;
  session?: ChatSession;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  success: [];
}>();

const chatStore = useChatStore();
const formRef = ref<FormInstance>();
const loading = ref(false);

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

const title = computed(() => (props.session ? "编辑会话" : "新建会话"));

const form = reactive({
  title: "",
});

const rules: FormRules = {
  title: [
    { required: true, message: "请输入会话标题", trigger: "blur" },
    { min: 1, max: 50, message: "标题长度在 1 到 50 个字符", trigger: "blur" },
  ],
};

// 监听会话变化，初始化表单
watch(
  () => props.session,
  (session) => {
    if (session) {
      form.title = session.title;
    } else {
      form.title = "";
    }
  },
  { immediate: true }
);

const resetForm = () => {
  formRef.value?.resetFields();
};

const handleClose = () => {
  visible.value = false;
  resetForm();
};

const handleSubmit = async () => {
  if (!formRef.value) return;

  const valid = await formRef.value.validate();
  if (!valid) return;

  loading.value = true;
  try {
    if (props.session) {
      // 更新会话
      await chatStore.updateSession(props.session.id, { title: form.title });
    } else {
      // 创建会话
      await chatStore.createSession({ title: form.title });
    }

    emit("success");
    handleClose();
  } catch (err) {
    // 错误已在 store 中处理
  } finally {
    loading.value = false;
  }
};
</script>