import { ref, watch } from 'vue'
const savedTheme = localStorage.getItem('theme')
export const theme = ref(savedTheme || 'dark')
export const setTheme = (newTheme) => {
    theme.value = newTheme
}
watch(
    theme,
    (newTheme) => {
        document.documentElement.dataset.theme = newTheme
        localStorage.setItem('theme', newTheme)
    },
    { immediate: true }
)

