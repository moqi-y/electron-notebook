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