<template>
    <div class="not-found-container">
      <div class="not-found-content">
        <div class="error-code">404</div>
        <div class="error-title">页面不存在</div>
        <div class="error-description">抱歉，您访问的页面可能已被删除或暂时不可用</div>
        <div class="action-buttons">
          <el-button type="primary" @click="goHome">返回首页</el-button>
          <el-button @click="goBack">返回上一页</el-button>
        </div>
        <div class="support-info">
          <p>如需帮助，请联系系统管理员或技术支持</p>
        </div>
      </div>
      
      <!-- 背景装饰 -->
      <div class="background-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>
    </div>
  </template>
  
  <script>
  import { useRouter } from 'vue-router'
  
  export default {
    name: 'NotFound',
    setup() {
      const router = useRouter()
  
      // 返回首页
      const goHome = () => {
        router.push('/login')
      }
  
      // 返回上一页
      const goBack = () => {
        router.go(-1)
      }
  
      return {
        goHome,
        goBack
      }
    }
  }
  </script>
  
  <style scoped>
  .not-found-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    padding: 20px;
    position: relative;
    overflow: hidden;
  }
  
  .not-found-content {
    text-align: center;
    padding: 60px 40px;
    background: white;
    border-radius: 24px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
    max-width: 600px;
    width: 100%;
    position: relative;
    z-index: 1;
  }
  
  .error-code {
    font-size: 120px;
    font-weight: 800;
    color: #FF6B35;
    line-height: 1;
    margin-bottom: 10px;
    text-shadow: 0 10px 20px rgba(255, 107, 53, 0.2);
  }
  
  .error-title {
    font-size: 32px;
    font-weight: 600;
    color: #333;
    margin-bottom: 20px;
  }
  
  .error-description {
    font-size: 18px;
    color: #666;
    margin-bottom: 40px;
    line-height: 1.6;
  }
  
  .action-buttons {
    display: flex;
    gap: 16px;
    justify-content: center;
    margin-bottom: 40px;
  }
  
  .action-buttons .el-button {
    padding: 12px 32px;
    font-size: 16px;
    border-radius: 12px;
  }
  
  .action-buttons .el-button--primary {
    background: linear-gradient(135deg, #FF6B35 0%, #FF8B5C 100%);
    border: none;
  }
  
  .support-info {
    padding-top: 30px;
    border-top: 1px solid #eee;
  }
  
  .support-info p {
    margin: 8px 0;
    color: #888;
    font-size: 14px;
  }
  
  /* 背景装饰 */
  .background-shapes {
    position: absolute;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  
  .shape {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.15;
  }
  
  .shape-1 {
    width: 400px;
    height: 400px;
    background: #FF6B35;
    top: -200px;
    right: -100px;
  }
  
  .shape-2 {
    width: 300px;
    height: 300px;
    background: #FF8B5C;
    bottom: -150px;
    left: -100px;
  }
  
  .shape-3 {
    width: 200px;
    height: 200px;
    background: #C44536;
    top: 50%;
    left: 10%;
  }
  
  /* 响应式设计 */
  @media (max-width: 768px) {
    .not-found-content {
      padding: 40px 20px;
    }
    
    .error-code {
      font-size: 80px;
    }
    
    .error-title {
      font-size: 24px;
    }
    
    .error-description {
      font-size: 16px;
    }
    
    .action-buttons {
      flex-direction: column;
      gap: 12px;
    }
    
    .action-buttons .el-button {
      width: 100%;
    }
  }
  
  @media (max-width: 480px) {
    .error-code {
      font-size: 60px;
    }
    
    .error-title {
      font-size: 20px;
    }
    
    .error-description {
      font-size: 14px;
    }
  }
  </style>