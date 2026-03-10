<!-- 消息表单组件 -->
<template>
  <div class="message-form">
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      @submit.prevent="handleSubmit"
    >
      <el-form-item prop="content">
        <el-input
          v-model="form.content"
          type="textarea"
          :rows="3"
          placeholder="输入消息内容..."
          :maxlength="500"
          show-word-limit
          resize="none"
        />
      </el-form-item>

      <div class="form-footer">
        <div class="role-selector">
          <el-radio-group v-model="form.role" size="small">
            <el-radio-button label="user">用户</el-radio-button>
            <el-radio-button label="assistant">助手</el-radio-button>
            <el-radio-button label="system">系统</el-radio-button>
            <el-radio-button label="tool">工具</el-radio-button>
          </el-radio-group>
        </div>

        <el-button
          type="primary"
          :loading="loading"
          :disabled="!form.content.trim() || !sessionId"
          @click="handleSubmit"
        >
          发送
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from "vue";
import type { FormInstance, FormRules } from "element-plus";
import { useChatStore } from "@/stores/chat";
import type { MessageCreate } from "@/types/chat";

interface Props {
  sessionId?: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  success: [];
}>();

const chatStore = useChatStore();
const formRef = ref<FormInstance>();
const loading = ref(false);

const form = reactive({
  content: "",
  role: "user" as const,
});

const rules: FormRules = {
  content: [
    { required: true, message: "请输入消息内容", trigger: "blur" },
    {
      min: 1,
      max: 500,
      message: "消息长度在 1 到 500 个字符",
      trigger: "blur",
    },
  ],
};

// 清空表单
const resetForm = () => {
  form.content = "";
  form.role = "user";
  formRef.value?.clearValidate();
};

// 监听会话变化
watch(
  () => props.sessionId,
  () => {
    resetForm();
  }
);

const handleSubmit = async () => {
  if (!formRef.value) return;
  if (!props.sessionId) return;

  const valid = await formRef.value.validate();
  if (!valid) return;

  loading.value = true;
  try {
    await chatStore.createMessage({
      session_id: props.sessionId,
      role: form.role,
      content: form.content.trim(),
    });

    resetForm();
    emit("success");
  } catch (err) {
    // 错误已在 store 中处理
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.message-form {
  border-top: 1px solid var(--el-border-color);
  padding: 16px;
  background-color: var(--el-fill-color-lighter);
}

.form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.role-selector {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>