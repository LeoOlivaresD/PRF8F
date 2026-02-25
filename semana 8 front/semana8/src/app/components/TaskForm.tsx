'use client';

import { useState, useEffect, use } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Task, TaskFormData } from '../lib/api';

interface TaskFormProps {
  taskToEdit?: Task;
  onSubmit: (task: TaskFormData | Omit<TaskFormData, 'nombreResponsable'>) => Promise<void>;
  onCancel: () => void;
}

/* Definir el tipo de valores que va a manejar el formulario */
interface FormValues {
  nombreResponsable: string;
  descripcionTarea: string;
  correoElectronico: string;
  ejecutada: boolean;
  fechaPlazo: string;
}


export default function TaskForm({ taskToEdit, onSubmit, onCancel }: TaskFormProps) {
  const { t, i18n } = useTranslation('task');


  /* Inicializar el estado del formulario con los valores de la tarea a editar o con valores vacíos para una nueva tarea */
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    trigger,
  } = useForm<FormValues>({
    defaultValues: taskToEdit
      ? {
          nombreResponsable: taskToEdit.nombreResponsable,
          descripcionTarea: taskToEdit.descripcionTarea,
          correoElectronico: taskToEdit.correoElectronico,
          ejecutada: taskToEdit.ejecutada,
          fechaPlazo: taskToEdit.fechaPlazo,
        }
      : {
          nombreResponsable: '',
          descripcionTarea: '',
          correoElectronico: '',
          ejecutada: false,
          fechaPlazo: '',
        },
  })

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      trigger();
    }
  }, [i18n.language, trigger, errors]);


  const [loading, setLoading] = useState(false);

  const onSubmitForm = async (data: FormValues) => {
    setLoading(true);
    try {
      const payload = taskToEdit ? {
        descripcionTarea: data.descripcionTarea,
        correoElectronico: data.correoElectronico,
        ejecutada: data.ejecutada,
        fechaPlazo: data.fechaPlazo,
      } : data;
      await onSubmit(payload);
      reset();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        {taskToEdit ? t('editTitle') : t('createTitle')}
      </h2>
      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">{t('label.responsible')}</label>
          <input
            type="text"
            {...register("nombreResponsable", { required: t('validation.required') })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-500"
          />
          {errors.nombreResponsable && <p className="text-red-600 text-sm">{errors.nombreResponsable?.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">{t('label.description')}</label>
          <textarea
            {...register("descripcionTarea", { required: t('validation.required') })}
            rows={3}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-500"
          />
          {errors.descripcionTarea && <p className="text-red-600 text-sm">{errors.descripcionTarea?.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">{t('label.email')}</label>
          <input
            type="email"
            {...register("correoElectronico", {
              required: t('validation.required'),
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: t('validation.email.invalid'),
              },
            })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-500"
          />
          {errors.correoElectronico && <p className="text-red-600 text-sm">{errors.correoElectronico?.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">{t('label.deadline')}</label>
          <input
            type="datetime-local"
            {...register("fechaPlazo", { 
              required: t('validation.required'),
              validate: (value) =>
                new Date(value) > new Date() || t('validation.date.future'),
            })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-500"
          />
          {errors.fechaPlazo && <p className="text-red-600 text-sm">{errors.fechaPlazo?.message}</p>}
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            {...register("ejecutada")}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label className="ml-2 block text-sm text-gray-900">{t('label.executed')}</label>
        </div>
        <div className="flex space-x-2">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition disabled:opacity-50"
          >
            {loading ? t('status.saving') : taskToEdit ? t('button.update', { ns: 'common' }) : t('button.create', { ns: 'common' })}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition"
          >
            {t('button.cancel', { ns: 'common' })}
          </button>
        </div>
      </form>
    </div>
  );
}