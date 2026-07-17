<template>
    <div v-if="isShow">
        <Edit :id="id"></Edit>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import Edit from '@components/Edit.vue';
import { useRouter } from 'vue-router';
import { useDocumentStore } from "@store/index"

let documentStore = useDocumentStore()

let router = useRouter()
let id = ref('')

const isShow = ref(false)

watch(documentStore, () => {
    id.value = documentStore.docId
})

onMounted(() => {
    id.value = router.currentRoute.value.query.id as string
    if (id.value) {
        isShow.value = true
    }
})

</script>

<style scoped></style>