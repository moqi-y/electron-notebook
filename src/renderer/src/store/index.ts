import { defineStore } from 'pinia'
import { MenuItem } from "../interface/navbar"

export const useNavbarStore = defineStore('navbar', {
  state: () => {
    return {
      knowledgeList: [] as MenuItem[], 
    }
  },
  actions: {
    setKnowledgeList(knowledgeList: MenuItem[]) { 
      this.knowledgeList = knowledgeList
    }
  }
})