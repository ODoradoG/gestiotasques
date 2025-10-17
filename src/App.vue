
<template>
  <v-app>
    <v-main>
      <v-container fluid>
        <v-toolbar class="mb-4" color="#fef5f0" flat>
      <v-toolbar-title class="text-h5" style="color:#b45309">
        Gestió de Tasques
      </v-toolbar-title>
        </v-toolbar>

        <task-table />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
  import TaskTable from './components/taskTable.vue'
</script>


<style>
body {
  background-color: #f5ecd7;
  font-family: 'Playfair Display', 'Merriweather', serif;
}
</style>
