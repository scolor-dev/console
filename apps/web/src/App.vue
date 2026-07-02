<script setup lang="ts">
import { onMounted, ref } from "vue";

type HealthResponse = {
  status: "ok" | "degraded";
  timestamp: string;
  bindings: { d1: boolean; r2: boolean; kv: boolean };
};

const apiUrl = import.meta.env.VITE_API_URL as string;

const health = ref<HealthResponse | null>(null);
const error = ref<string | null>(null);
const loading = ref(true);

async function fetchHealth() {
  loading.value = true;
  error.value = null;
  try {
    const res = await fetch(`${apiUrl}/health`);
    health.value = (await res.json()) as HealthResponse;
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Unknown error";
  } finally {
    loading.value = false;
  }
}

onMounted(fetchHealth);
</script>

<template>
  <main>
    <h1>Hono API Health</h1>
    <p>API: {{ apiUrl }}</p>

    <p v-if="loading">Loading...</p>
    <p v-else-if="error">Error: {{ error }}</p>
    <div v-else-if="health">
      <p>status: <strong>{{ health.status }}</strong></p>
      <p>timestamp: {{ health.timestamp }}</p>
      <ul>
        <li>D1: {{ health.bindings.d1 ? "OK" : "NG" }}</li>
        <li>R2: {{ health.bindings.r2 ? "OK" : "NG" }}</li>
        <li>KV: {{ health.bindings.kv ? "OK" : "NG" }}</li>
      </ul>
    </div>

    <button @click="fetchHealth">Refresh</button>
  </main>
</template>
