
<template>
  <div>
    <v-row align="center" class="mb-4">
      <v-col cols="12" md="4">
        <v-text-field
          v-model="search"
          clearable
          density="comfortable"
          hide-details
          label="Cerca per títol o descripció"
          variant="outlined"
        />
      </v-col>

      <v-col cols="6" md="3">
        <v-select
          v-model="order"
          density="comfortable"
          hide-details
          item-title="text"
          item-value="value"
          :items="orderOptions"
          label="Ordena per"
          variant="outlined"
        />
      </v-col>

      <v-col class="d-flex align-center justify-center justify-md-start" cols="6" md="3">
        <v-btn
          class="me-2 d-flex align-center"
          :color="showOnlyPending ? '#b45309' : '#d97706'"
          style="height:56px;"
          variant="flat"
          @click="showOnlyPending = !showOnlyPending"
        >
          <v-icon color="white" left>mdi-format-list-checks</v-icon>
          <span style="display:flex;align-items:center;">{{ showOnlyPending ? 'Mostrant només pendents' : 'Mostra només pendents' }}</span>
        </v-btn>
      </v-col>

      <v-col class="d-flex justify-center justify-md-end" cols="12" md="2">
        <v-btn
          class="me-2 nova-tasca-btn"
          color="#b45309"
          style="font-size:2rem; padding:24px 56px; min-width:260px; min-height:70px; border-radius:22px; font-family:'Playfair Display','Merriweather',serif; font-weight:700; letter-spacing:1px;"
          variant="flat"
          @click="openNew"
        >
          <v-icon color="white" left style="font-size:2.2rem;">mdi-plus</v-icon>
          <span>Nova tasca</span>
        </v-btn>
      </v-col>
    </v-row>

    <v-card class="mt-2" style="background: #f5f7fa; border-radius: 18px; box-shadow: 0 2px 12px #b0b8c1;">
      <v-card-title class="text-h5" style="font-family:'Playfair Display','Merriweather',serif; color:#2a3a4d; background:#e3e8ee; border-radius: 18px 18px 0 0;">
        Llista de tasques
      </v-card-title>
      <v-card-text style="padding:0;">
        <v-data-table
          class="taula-elegant"
          :headers="tableHeaders"
          hide-default-footer
          item-key="id"
          :items="filteredTasks"
          :no-data-text="'No hi ha tasques. Afegeix-ne una per començar.'"
        >
          <template #item.title="{ item }">
            <span :class="item.completed ? 'text-decoration-line-through text-grey-darken-1' : ''">{{ item.title }}</span>
          </template>
          <template #item.description="{ item }">
            {{ item.description || 'Sense descripció' }}
          </template>
          <template #item.completed="{ item }">
            <v-chip :color="item.completed ? 'primary' : 'info'" size="small" text-color="white">
              {{ item.completed ? 'Completada' : 'Pendent' }}
            </v-chip>
          </template>
          <template #item.createdAt="{ item }">
            <span>{{ formatDate(item.createdAt) }}</span>
          </template>
          <template #item.actions="{ item }">
            <v-btn icon :style="{ backgroundColor: '#2a3a4d', marginRight: '12px' }" @click="openEdit(item)">
              <v-icon color="white">mdi-pencil</v-icon>
            </v-btn>
            <v-btn icon :style="{ backgroundColor: '#5c6f82' }" @click="confirmDelete(item)">
              <v-icon color="white">mdi-delete</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <TaskDialog
      v-model="dialog"
      :editing="editing"
      :task="form"
      @save="saveTask"
    />

    <v-dialog v-model="deleteDialog" max-width="500px">
      <v-card>
        <v-card-title class="text-h6">Confirmació</v-card-title>
        <v-card-text>
          Estàs segur que vols eliminar la tasca "<strong>{{ toDelete?.title }}</strong>"?
          Aquesta acció no es pot desfer.
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancel·lar</v-btn>
          <v-btn color="error" @click="deleteTaskConfirmed">Eliminar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
  import { computed, onMounted, ref, watch } from 'vue'
  import TaskDialog from './taskDialog.vue'

  const STORAGE_KEY = 'tasques-vue3'
  const tasks = ref([])
  const search = ref('')
  const order = ref('desc')
  const orderOptions = [
    { text: 'Més recent → Més antic', value: 'desc' },
    { text: 'Més antic → Més recent', value: 'asc' }
  ]
  const showOnlyPending = ref(false)
  const dialog = ref(false)
  const editing = ref(false)
  const form = ref({ id: null, title: '', description: '', completed: false, createdAt: null })
  const deleteDialog = ref(false)
  const toDelete = ref(null)

  function loadFromLocalStorage() {
    const raw = localStorage.getItem(STORAGE_KEY)
    tasks.value = raw ? JSON.parse(raw) : []
  }

  function saveToLocalStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.value))
  }

  onMounted(loadFromLocalStorage)
  watch(tasks, saveToLocalStorage, { deep: true })

  function openNew() {
    editing.value = false
    form.value = { id: null, title: '', description: '', completed: false, createdAt: null }
    dialog.value = true
  }

  function openEdit(task) {
    editing.value = true
    form.value = { ...task }
    dialog.value = true
  }

  function saveTask(task) {
    if (!task.title || !task.title.trim()) return
    if (task.id) {
      const idx = tasks.value.findIndex(t => t.id === task.id)
      if (idx !== -1) tasks.value[idx] = { ...task }
    } else {
      task.id = Date.now()
      task.createdAt = new Date().toISOString()
      tasks.value.push({ ...task })
    }
  }

  function confirmDelete(task) {
    toDelete.value = task
    deleteDialog.value = true
  }

  function deleteTaskConfirmed() {
    if (!toDelete.value) return
    tasks.value = tasks.value.filter(t => t.id !== toDelete.value.id)
    toDelete.value = null
    deleteDialog.value = false
  }

  function formatDate(iso) {
    if (!iso) return '-'
    try {
      return new Date(iso).toLocaleString('ca-ES', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
      })
    } catch {
      return iso
    }
  }

  const tableHeaders = [
    { text: 'Títol', value: 'title', align: 'start' },
    { text: 'Descripció', value: 'description', align: 'start' },
    { text: 'Estat', value: 'completed', align: 'center' },
    { text: 'Data', value: 'createdAt', align: 'center' },
    { text: 'Accions', value: 'actions', align: 'center', sortable: false }
  ]

  const sortedTasks = computed(() => {
    const arr = [...tasks.value]
    arr.sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime()
      const tb = new Date(b.createdAt || 0).getTime()
      return order.value === 'asc' ? ta - tb : tb - ta
    })
    return arr
  })

  const filteredTasks = computed(() => {
    let arr = sortedTasks.value
    if (showOnlyPending.value) arr = arr.filter(t => !t.completed)
    if (search.value && search.value.trim()) {
      const q = search.value.toLowerCase().trim()
      arr = arr.filter(t =>
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.description && t.description.toLowerCase().includes(q))
      )
    }
    return arr
  })
</script>

<style scoped>
.taula-elegant >>> th {
  background-color: #e3e8ee;
  color: #2a3a4d;
  font-family: 'Playfair Display', 'Merriweather', serif;
  font-size: 1.1rem;
  font-weight: 700;
}
.taula-elegant >>> td {
  background-color: #f5f7fa;
  color: #2a3a4d;
  font-family: 'Playfair Display', 'Merriweather', serif;
  font-size: 1rem;
}
.text-decoration-line-through {
  text-decoration: line-through;
  color: #5c6f82 !important;
}
</style>
