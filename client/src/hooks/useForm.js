import { useState, useCallback } from 'react';
import { useForm as useReactHookForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';

export const useForm = (defaultValues = {}, onSubmit) => {
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
    clearErrors
  } = useReactHookForm({
    defaultValues,
    mode: 'onChange'
  });

  const submitForm = useCallback(async (data) => {
    try {
      setSubmitting(true);
      setFormErrors({});
      
      await onSubmit(data);
      toast.success('Form submitted successfully!');
      reset();
      
    } catch (error) {
      const apiErrors = error.response?.data?.error;
      
      if (apiErrors && typeof apiErrors === 'object') {
        // Handle field-specific errors
        const fieldErrors = {};
        Object.keys(apiErrors).forEach(key => {
          fieldErrors[key] = apiErrors[key][0];
        });
        setFormErrors(fieldErrors);
      } else {
        toast.error(apiErrors || 'Form submission failed');
      }
    } finally {
      setSubmitting(false);
    }
  }, [onSubmit, reset]);

  const hasErrors = Object.keys(errors).length > 0 || Object.keys(formErrors).length > 0;

  return {
    register,
    handleSubmit: handleSubmit(submitForm),
    errors: { ...errors, ...formErrors },
    submitting,
    reset,
    watch,
    setValue,
    clearErrors,
    hasErrors,
    setFormErrors
  };
};