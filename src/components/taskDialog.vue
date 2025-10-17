
<template>
  <v-dialog v-model="open" max-width="600px">
    <v-card>
      <v-card-title>{{ editing ? 'Editar tasca' : 'Nova tasca' }}</v-card-title>
      <v-card-text>
        <v-form ref="formRef" v-model="formValid">
          <v-text-field
            v-model="taskData.title"
            label="Títol"
            required
            :rules="[v => !!v || 'El títol és obligatori']"
          />
          <v-textarea
            v-model="taskData.description"
            label="Descripció (opcional)"
            rows="3"
          />
          <v-switch v-model="taskData.completed" label="Completada" />
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn text @click="close">Cancel·lar</v-btn>
        <v-btn color="#b45309" :disabled="!formValid" @click="onSave">Desar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
  import { computed, ref, watch } from 'vue'

  const props = defineProps({
    modelValue: { type: Boolean, default: false },
    editing: { type: Boolean, default: false },
    task: { type: Object, default: () => ({ id: null, title: '', description: '', completed: false, createdAt: null }) }
  })
  const emit = defineEmits(['update:modelValue', 'save'])

  const formValid = ref(false)
  const formRef = ref(null)
  const taskData = ref({ ...props.task })

  watch(() => props.task, (val) => {
    taskData.value = { ...val }
  })

  const open = computed({
    get: () => props.modelValue,
    set: (v) => emit('update:modelValue', v)
  })

  function close() {
    emit('update:modelValue', false)
  }

  function onSave() {
    if (!taskData.value.title || !taskData.value.title.trim()) return
    const out = { ...taskData.value }
    out.title = out.title.trim()
    if (!out.createdAt) out.createdAt = new Date().toISOString()
    emit('save', out)
    close()
  }
</script>
