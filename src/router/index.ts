import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'

const routes = [
  {
    path: '/',
    component: AppLayout,
    children: [
      { path: '', name: 'home', component: () => import('@/views/HomeView.vue') },
      { path: 'adjuster', component: () => import('@/views/tools/AdjusterView.vue') },
      { path: 'combiner', component: () => import('@/views/tools/CombinerView.vue') },
      { path: 'changer', component: () => import('@/views/tools/ChangerView.vue') },
      { path: 'convert', component: () => import('@/views/tools/ConvertView.vue') },
      { path: 'remover', component: () => import('@/views/tools/RemoverView.vue') },
      { path: 'merger', component: () => import('@/views/tools/MergerView.vue') },
      { path: 'debug', component: () => import('@/views/tools/DebugView.vue') },
      { path: 'ctf', component: () => import('@/views/tools/CtfView.vue') },
      { path: 'stripper', component: () => import('@/views/tools/StripperView.vue') },
      { path: 'booster', component: () => import('@/views/tools/BoosterView.vue') },
      { path: 'breakremover', component: () => import('@/views/tools/BreakRemoverView.vue') },
      { path: 'peak', component: () => import('@/views/tools/PeakView.vue') },
      { path: 'extender', component: () => import('@/views/tools/ExtenderView.vue') },
      { path: 'elevation', component: () => import('@/views/tools/ElevationView.vue') },
    ],
  },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})
