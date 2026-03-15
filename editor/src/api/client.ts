import axios from 'axios';

// 🏭 造砖厂：SkillCraft-AI 的地址 (用于获取组件列表)
const SKILL_API_BASE = "http://127.0.0.1:8000/api/v1"; 

// ⚙️ 编译厂：当前 GameCraft-AI 后端的地址 (用于生成 Godot 实体)
const COMPILER_API_BASE = "http://127.0.0.1:8001/api/v1";

export const apiClient = {
  // 从 SkillCraft-AI (8000端口) 获取数据
  getLibrary: async (): Promise<any[]> => {
    try {
      const res = await axios.get(`${SKILL_API_BASE}/library/skills`);
      return res.data;
    } catch (err) {
      console.error("无法连接 SkillCraft-AI 组件库:", err);
      return [];
    }
  },
  
  // 发送给 GameCraft-AI 自己的 Python 后端 (8001端口)
  exportBlueprint: async (nodes: any[], edges: any[]) => {
    try {
      const payload = { nodes, edges };
      const res = await axios.post(`${COMPILER_API_BASE}/compile`, payload);
      return res.data;
    } catch (err) {
      console.error("导出蓝图失败:", err);
      throw err;
    }
  }
};