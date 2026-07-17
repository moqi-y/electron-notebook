export interface MenuItem {
    name: string
    icon?: any
    path: string
    children?: MenuItem[]
}


export interface MenuList {
    id: String,
    title: String,
    createAt: String,
}