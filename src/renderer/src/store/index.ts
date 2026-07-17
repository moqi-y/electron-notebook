import { defineStore } from 'pinia'

export const useNavbarStore = defineStore('navbar', {
  state: () => {
    return {
      knowledgeList: [] as object[],
    }
  },
  actions: {
    setKnowledgeList(knowledgeList: object[]) {
      this.knowledgeList = knowledgeList
    }
  }
})


export const useDocumentStore = defineStore('document', {
  state: () => {
    return {
      docId: '' as string,
    }
  },
  actions: {
    setDocId(docId: string) {
      this.docId = docId
    }
  }
})
