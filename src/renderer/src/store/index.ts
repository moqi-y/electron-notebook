import { defineStore } from 'pinia'

//  `defineStore()` 的返回值的命名是自由的
// 但最好含有 store 的名字，且以 `use` 开头，以 `Store` 结尾。
// (比如 `useUserStore`，`useCartStore`，`useProductStore`)
// 第一个参数是你的应用中 Store 的唯一 ID。
export const useWinTitleStore = defineStore('winTitle', {
  state: () => {
    return {
      winTitle: "小鹿记",
    }
  },
  getters: {
    winTitle: (state) => {
      return state.winTitle
    }
  },
  actions: {
    setWinTitle(title: string) {
      this.winTitle = title
    }
  }

  // 其他配置...
})

// 使用示例
// get
// const store = useStore()
// console.log(store.winTitle) // "小鹿记"
// set
// store.winTitle = "小鹿记"
// console.log(store.winTitle) // "小鹿记"
// store.winTitle = "小鹿记"
// console.log(store.winTitle) // "小鹿记"