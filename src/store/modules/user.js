export default {
  namespaced: true,
  state: {
    userInfo: null,
    isLoggedIn: false,
    role: null
  },
  mutations: {
    SET_USER_INFO(state, userInfo) {
      state.userInfo = userInfo
      state.isLoggedIn = true
      state.role = userInfo?.role
    },
    LOGOUT(state) {
      state.userInfo = null
      state.isLoggedIn = false
      state.role = null
    }
  },
  actions: {
    async login({ commit }, { username, password, expectedRole }) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const validAccounts = {
            producer: { username: 'producer123', password: '123456' },
            consumer: { username: 'consumer123', password: '123456' },
            logistics: { username: 'logistics123', password: '123456' },
            retailer: { username: 'retailer123', password: '123456' }
          }
          
          const validAccount = validAccounts[expectedRole]
          
          if (username === validAccount.username && password === validAccount.password) {
            let id, name, phone
            switch (expectedRole) {
              case 'producer':
                id = 1
                name = '生产方张三'
                phone = '13800138000'
                break
              case 'consumer':
                id = 2
                name = '消费方李四'
                phone = '13800138001'
                break
              case 'logistics':
                id = 3
                name = '物流方王五'
                phone = '13800138002'
                break
              case 'retailer':
                id = 4
                name = '零售方赵六'
                phone = '13800138003'
                break
              default:
                id = 1
                name = '用户'
                phone = ''
            }
            
            const userInfo = {
              id,
              username: username,
              role: expectedRole,
              name,
              phone
            }
            
            commit('SET_USER_INFO', userInfo)
            localStorage.setItem('userRole', expectedRole)
            
            resolve({ success: true, userInfo })
          } else {
            reject(new Error('用户名或密码错误'))
          }
        }, 1000)
      })
    },
    
    async checkLoginStatus({ commit }) {
      const savedRole = localStorage.getItem('userRole')
      
      if (savedRole) {
        let id, name, phone
        switch (savedRole) {
          case 'producer':
            id = 1
            name = '生产方张三'
            phone = '13800138000'
            break
          case 'consumer':
            id = 2
            name = '消费方李四'
            phone = '13800138001'
            break
          case 'logistics':
            id = 3
            name = '物流方王五'
            phone = '13800138002'
            break
          case 'retailer':
            id = 4
            name = '零售方赵六'
            phone = '13800138003'
            break
          default:
            id = 1
            name = '用户'
            phone = ''
        }
        
        const userInfo = {
          id,
          username: savedRole === 'producer' ? 'producer123' : savedRole === 'logistics' ? 'logistics123' : savedRole === 'retailer' ? 'retailer123' : 'consumer123',
          role: savedRole,
          name,
          phone
        }
        
        commit('SET_USER_INFO', userInfo)
      }
    },
    
    logout({ commit }) {
      commit('LOGOUT')
      localStorage.removeItem('userRole')
    }
  }
}