/**
 * 表单处理逻辑Behavior
 * 
 * 提供表单验证、提交等通用逻辑
 */

interface FormField {
  value: unknown;
  error?: string;
  required?: boolean;
}

Behavior({
  data: {
    formData: {} as Record<string, FormField>,
    formErrors: {} as Record<string, string>
  },

  methods: {
    /**
     * 设置表单字段值
     * @param fieldName 字段名
     * @param value 字段值
     */
    setFieldValue(fieldName: string, value: unknown) {
      const formData = { ...this.data.formData };
      formData[fieldName] = {
        ...formData[fieldName],
        value,
        error: undefined
      };
      this.setData({ formData });
    },

    /**
     * 设置表单字段错误
     * @param fieldName 字段名
     * @param error 错误信息
     */
    setFieldError(fieldName: string, error: string) {
      const formData = { ...this.data.formData };
      formData[fieldName] = {
        ...formData[fieldName],
        error
      };
      this.setData({ formData });
    },

    /**
     * 验证表单字段
     * @param fieldName 字段名
     * @param validator 验证函数
     * @returns 是否通过验证
     */
    validateField(fieldName: string, validator?: (value: unknown) => string | undefined): boolean {
      const field = this.data.formData[fieldName];
      if (!field) {
        return true;
      }

      // 必填验证
      if (field.required && (!field.value || field.value === "")) {
        this.setFieldError(fieldName, "此字段为必填项");
        return false;
      }

      // 自定义验证
      if (validator) {
        const error = validator(field.value);
        if (error) {
          this.setFieldError(fieldName, error);
          return false;
        }
      }

      // 清除错误
      this.setFieldError(fieldName, "");
      return true;
    },

    /**
     * 验证整个表单
     * @param validators 验证规则对象
     * @returns 是否通过验证
     */
    validateForm(validators?: Record<string, (value: unknown) => string | undefined>): boolean {
      let isValid = true;
      const formData = this.data.formData;

      for (const fieldName in formData) {
        const validator = validators?.[fieldName];
        if (!this.validateField(fieldName, validator)) {
          isValid = false;
        }
      }

      return isValid;
    },

    /**
     * 重置表单
     */
    resetForm() {
      this.setData({
        formData: {},
        formErrors: {}
      });
    },

    /**
     * 获取表单数据
     * @returns 表单数据对象
     */
    getFormData(): Record<string, unknown> {
      const formData = this.data.formData;
      const result: Record<string, unknown> = {};
      for (const key in formData) {
        result[key] = formData[key].value;
      }
      return result;
    }
  }
});
