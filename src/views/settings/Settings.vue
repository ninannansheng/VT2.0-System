<template>
  <div class="settings-container">
    <div class="sidebar">
      <div class="sidebar-header">
        <Setting class="icon" />
        <span>系统管理</span>
      </div>
      <div class="sidebar-menu">
        <button 
          v-for="tab in tabs" 
          :key="tab.id"
          class="menu-item"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <component :is="tab.icon" class="menu-icon" />
          <span>{{ tab.name }}</span>
        </button>
      </div>
    </div>
    
    <div class="content-area">
      <div class="content-header">
        <span class="title">{{ tabs.find(t => t.id === activeTab)?.name }}</span>
        <div class="header-actions">
          <button class="action-btn cancel">取消</button>
          <button class="action-btn reset" @click="resetSettings">恢复默认</button>
          <button 
            class="action-btn save" 
            :disabled="!hasChanges"
            @click="saveSettings"
          >保存配置</button>
        </div>
      </div>
      
      <div class="settings-content">
        <div v-if="activeTab === 'general'" class="settings-section">
          <div class="section-header">
            <User class="icon" />
            <span>登录设置</span>
          </div>
          <div class="settings-form">
            <div class="form-item">
              <label class="switch-label">
                <span>自动登录</span>
                <span class="switch-description">启动时自动登录上次账号</span>
              </label>
              <el-switch v-model="generalSettings.autoLogin" @change="handleChange" />
            </div>
            <div class="form-item">
              <label class="switch-label">
                <span>自动更新</span>
                <span class="switch-description">启动时检查并自动更新客户端</span>
              </label>
              <el-switch v-model="generalSettings.autoUpdate" @change="handleChange" />
            </div>
            <div class="form-item">
              <label>登录超时时间</label>
              <div class="input-with-unit">
                <input 
                  v-model.number="generalSettings.loginTimeout" 
                  type="number" 
                  min="1" 
                  max="60"
                  class="text-input"
                  @change="handleChange"
                />
                <span class="unit">分钟</span>
              </div>
            </div>
          </div>
          
          <div class="section-header">
            <Setting class="icon" />
            <span>系统设置</span>
          </div>
          <div class="settings-form">
            <div class="form-item">
              <label>日志保存路径</label>
              <input 
                v-model="generalSettings.logPath" 
                type="text" 
                class="text-input"
                @change="handleChange"
              />
            </div>
            <div class="form-item">
              <label class="switch-label">
                <span>显示客服联系方式</span>
                <span class="switch-description">在界面上显示客服电话和邮箱</span>
              </label>
              <el-switch v-model="generalSettings.showSupport" @change="handleChange" />
            </div>
          </div>
        </div>
        
        <div v-if="activeTab === 'market'" class="settings-section">
          <div class="section-header">
            <Monitor class="icon" />
            <span>行情刷新</span>
          </div>
          <div class="settings-form">
            <div class="form-item">
              <label>自动刷新频率</label>
              <select v-model="marketSettings.refreshInterval" class="select-input" @change="handleChange">
                <option :value="1">1秒</option>
                <option :value="3">3秒</option>
                <option :value="5">5秒</option>
                <option :value="10">10秒</option>
              </select>
            </div>
          </div>
          
          <div class="section-header">
            <Brush class="icon" />
            <span>行情颜色</span>
          </div>
          <div class="settings-form">
            <div class="form-item">
              <label>涨</label>
              <div class="color-picker">
                <input type="color" v-model="marketSettings.upColor" class="color-input" @change="handleChange" />
                <span class="color-value">{{ marketSettings.upColor }}</span>
              </div>
            </div>
            <div class="form-item">
              <label>跌</label>
              <div class="color-picker">
                <input type="color" v-model="marketSettings.downColor" class="color-input" @change="handleChange" />
                <span class="color-value">{{ marketSettings.downColor }}</span>
              </div>
            </div>
            <div class="form-item">
              <label>平</label>
              <div class="color-picker">
                <input type="color" v-model="marketSettings.flatColor" class="color-input" @change="handleChange" />
                <span class="color-value">{{ marketSettings.flatColor }}</span>
              </div>
            </div>
          </div>
          
          <div class="section-header">
            <Setting class="icon" />
            <span>默认配置</span>
          </div>
          <div class="settings-form">
            <div class="form-item">
              <label>K线默认周期</label>
              <select v-model="marketSettings.defaultKlinePeriod" class="select-input" @change="handleChange">
                <option v-for="period in klinePeriods" :key="period.id" :value="period.id">
                  {{ period.name }}
                </option>
              </select>
            </div>
            <div class="form-item">
              <label>自选品种默认排序</label>
              <select v-model="marketSettings.defaultSort" class="select-input" @change="handleChange">
                <option v-for="sort in sortOptions" :key="sort.id" :value="sort.id">
                  {{ sort.name }}
                </option>
              </select>
            </div>
          </div>
          
          <div class="section-header server-section-header">
            <Monitor class="icon" />
            <span>行情服务器地址</span>
            <div class="section-actions">
              <button class="action-btn add-btn" @click="openAddServerModal">新增</button>
              <button class="action-btn delete-btn" @click="deleteServers">删除</button>
            </div>
          </div>
          <div class="server-table-container">
            <table class="server-table">
              <thead>
                <tr>
                  <th>
                    <input 
                      type="checkbox" 
                      :checked="selectedServerIds.length === marketServers.length && marketServers.length > 0" 
                      @change="toggleSelectAll"
                    />
                  </th>
                  <th>服务器名称</th>
                  <th>地址</th>
                  <th>端口</th>
                  <th>协议</th>
                  <th>状态</th>
                  <th>默认</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="server in marketServers" :key="server.id">
                  <td>
                    <input 
                      type="checkbox" 
                      :checked="selectedServerIds.includes(server.id)" 
                      @click="toggleSelect(server.id)"
                    />
                  </td>
                  <td>{{ server.name }}</td>
                  <td>{{ server.host }}</td>
                  <td>{{ server.port }}</td>
                  <td>{{ server.protocol }}</td>
                  <td>
                    <span class="status-badge" :class="server.status">
                      {{ server.status === 'active' ? '在线' : '离线' }}
                    </span>
                  </td>
                  <td>
                    <span v-if="server.default" class="default-badge">默认</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div v-if="showAddServerModal" class="modal-overlay" @click.self="showAddServerModal = false">
            <div class="modal-content">
              <div class="modal-header">
                <span class="modal-title">新增行情服务器</span>
                <button class="modal-close" @click="showAddServerModal = false">×</button>
              </div>
              <div class="modal-body">
                <div class="form-group">
                  <label>服务器名称</label>
                  <input 
                    v-model="newServer.name" 
                    type="text" 
                    class="modal-input"
                    placeholder="请输入服务器名称"
                  />
                </div>
                <div class="form-group">
                  <label>服务器地址</label>
                  <input 
                    v-model="newServer.host" 
                    type="text" 
                    class="modal-input"
                    placeholder="请输入服务器IP地址"
                  />
                </div>
                <div class="form-group">
                  <label>端口</label>
                  <input 
                    v-model.number="newServer.port" 
                    type="number" 
                    class="modal-input"
                    placeholder="请输入端口号"
                  />
                </div>
                <div class="form-group">
                  <label>协议</label>
                  <select v-model="newServer.protocol" class="modal-select">
                    <option value="TCP">TCP</option>
                    <option value="UDP">UDP</option>
                    <option value="WebSocket">WebSocket</option>
                  </select>
                </div>
              </div>
              <div class="modal-footer">
                <button class="modal-btn cancel" @click="showAddServerModal = false">取消</button>
                <button class="modal-btn confirm" @click="addServer">确定</button>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="activeTab === 'trade'" class="settings-section">
          <div class="section-header">
            <Monitor class="icon" />
            <span>下单设置</span>
          </div>
          <div class="settings-form">
            <div class="form-item">
              <label>默认价格类型</label>
              <select v-model="tradeSettings.defaultPriceType" class="select-input" @change="handleChange">
                <option value="limit">限价</option>
                <option value="market">市价</option>
              </select>
            </div>
            <div class="form-item">
              <label>默认开平方向</label>
              <select v-model="tradeSettings.defaultOffset" class="select-input" @change="handleChange">
                <option value="open">开仓</option>
                <option value="close">平仓</option>
              </select>
            </div>
            <div class="form-item">
              <label>委托数量步长</label>
              <input 
                v-model.number="tradeSettings.quantityStep" 
                type="number" 
                min="1" 
                max="100"
                class="text-input"
                @change="handleChange"
              />
            </div>
          </div>
          
          <div class="section-header">
            <Setting class="icon" />
            <span>风险控制</span>
          </div>
          <div class="settings-form">
            <div class="form-item">
              <label>大单阈值</label>
              <div class="input-with-unit">
                <input 
                  v-model.number="tradeSettings.largeOrderThreshold" 
                  type="number" 
                  min="1" 
                  max="1000"
                  class="text-input"
                  @change="handleChange"
                />
                <span class="unit">手</span>
              </div>
            </div>
            <div class="form-item">
              <label class="switch-label">
                <span>市价下单风险提示</span>
                <span class="switch-description">下单前弹出风险提示确认</span>
              </label>
              <el-switch v-model="tradeSettings.marketOrderWarning" @change="handleChange" />
            </div>
            <div class="form-item">
              <label>平仓默认数量</label>
              <select v-model="tradeSettings.defaultCloseQuantity" class="select-input" @change="handleChange">
                <option value="all">全部平仓</option>
                <option value="custom">自定义</option>
              </select>
            </div>
          </div>
          
          <div class="section-header server-section-header">
            <Monitor class="icon" />
            <span>交易服务器地址</span>
            <div class="section-actions">
              <button class="action-btn add-btn" @click="openAddTradeServerModal">新增</button>
              <button class="action-btn delete-btn" @click="deleteTradeServers">删除</button>
            </div>
          </div>
          <div class="server-table-container">
            <table class="server-table">
              <thead>
                <tr>
                  <th>
                    <input 
                      type="checkbox" 
                      :checked="selectedTradeServerIds.length === tradeServers.length && tradeServers.length > 0" 
                      @change="toggleTradeSelectAll"
                    />
                  </th>
                  <th>服务器名称</th>
                  <th>地址</th>
                  <th>端口</th>
                  <th>协议</th>
                  <th>状态</th>
                  <th>默认</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="server in tradeServers" :key="server.id">
                  <td>
                    <input 
                      type="checkbox" 
                      :checked="selectedTradeServerIds.includes(server.id)" 
                      @click="toggleTradeSelect(server.id)"
                    />
                  </td>
                  <td>{{ server.name }}</td>
                  <td>{{ server.host }}</td>
                  <td>{{ server.port }}</td>
                  <td>{{ server.protocol }}</td>
                  <td>
                    <span class="status-badge" :class="server.status">
                      {{ server.status === 'active' ? '在线' : '离线' }}
                    </span>
                  </td>
                  <td>
                    <span v-if="server.default" class="default-badge">默认</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div v-if="showAddTradeServerModal" class="modal-overlay" @click.self="showAddTradeServerModal = false">
            <div class="modal-content">
              <div class="modal-header">
                <span class="modal-title">新增交易服务器</span>
                <button class="modal-close" @click="showAddTradeServerModal = false">×</button>
              </div>
              <div class="modal-body">
                <div class="form-group">
                  <label>服务器名称</label>
                  <input 
                    v-model="newTradeServer.name" 
                    type="text" 
                    class="modal-input"
                    placeholder="请输入服务器名称"
                  />
                </div>
                <div class="form-group">
                  <label>服务器地址</label>
                  <input 
                    v-model="newTradeServer.host" 
                    type="text" 
                    class="modal-input"
                    placeholder="请输入服务器IP地址"
                  />
                </div>
                <div class="form-group">
                  <label>端口</label>
                  <input 
                    v-model.number="newTradeServer.port" 
                    type="number" 
                    class="modal-input"
                    placeholder="请输入端口号"
                  />
                </div>
                <div class="form-group">
                  <label>协议</label>
                  <select v-model="newTradeServer.protocol" class="modal-select">
                    <option value="TCP">TCP</option>
                    <option value="UDP">UDP</option>
                    <option value="WebSocket">WebSocket</option>
                  </select>
                </div>
              </div>
              <div class="modal-footer">
                <button class="modal-btn cancel" @click="showAddTradeServerModal = false">取消</button>
                <button class="modal-btn confirm" @click="addTradeServer">确定</button>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="activeTab === 'account'" class="settings-section">
          <div class="section-header">
            <Link class="icon" />
            <span>绑定关系配置</span>
          </div>
          
          <div class="binding-form">
            <div class="binding-form-item">
              <label>系统用户</label>
              <select v-model="bindingSettings.userId" class="select-input">
                <option value="">请选择系统用户</option>
                <option v-for="user in systemUsers" :key="user.id" :value="user.id">
                  {{ user.username }} - {{ user.name }}
                </option>
              </select>
            </div>
            <div class="binding-form-item">
              <label>交易账户 <span class="multi-select-hint">(多选)</span></label>
              <div class="multi-select-container">
                <div 
                  v-for="account in tradeAccounts" 
                  :key="account.id"
                  class="multi-select-item"
                  :class="{ selected: bindingSettings.tradeAccountIds.includes(account.id) }"
                  @click="toggleMultiSelect(bindingSettings.tradeAccountIds, account.id)"
                >
                  {{ account.accountNo }} - {{ account.broker }}
                </div>
              </div>
              <div v-if="bindingSettings.tradeAccountIds.length > 0" class="selected-values">
                已选: {{ tradeAccounts.filter(a => bindingSettings.tradeAccountIds.includes(a.id)).map(a => a.accountNo).join(', ') }}
              </div>
            </div>
            <div class="binding-form-item">
              <label>行情服务 <span class="multi-select-hint">(多选)</span></label>
              <div class="multi-select-container">
                <div 
                  v-for="service in marketServices" 
                  :key="service.id"
                  class="multi-select-item"
                  :class="{ selected: bindingSettings.marketServiceIds.includes(service.id) }"
                  @click="toggleMultiSelect(bindingSettings.marketServiceIds, service.id)"
                >
                  {{ service.name }} ({{ service.host }}:{{ service.port }})
                </div>
              </div>
              <div v-if="bindingSettings.marketServiceIds.length > 0" class="selected-values">
                已选: {{ marketServices.filter(m => bindingSettings.marketServiceIds.includes(m.id)).map(m => m.name).join(', ') }}
              </div>
            </div>
            <div class="binding-form-item">
              <label>交易服务 <span class="multi-select-hint">(多选)</span></label>
              <div class="multi-select-container">
                <div 
                  v-for="service in tradeServices" 
                  :key="service.id"
                  class="multi-select-item"
                  :class="{ selected: bindingSettings.tradeServiceIds.includes(service.id) }"
                  @click="toggleMultiSelect(bindingSettings.tradeServiceIds, service.id)"
                >
                  {{ service.name }} ({{ service.host }}:{{ service.port }})
                </div>
              </div>
              <div v-if="bindingSettings.tradeServiceIds.length > 0" class="selected-values">
                已选: {{ tradeServices.filter(t => bindingSettings.tradeServiceIds.includes(t.id)).map(t => t.name).join(', ') }}
              </div>
            </div>
          </div>
          
          <div class="binding-actions">
            <button class="binding-btn" @click="saveBinding">{{ editingBindingId ? '更新绑定' : '保存绑定' }}</button>
            <button v-if="editingBindingId" class="binding-btn cancel-btn" @click="clearBindingForm">清空</button>
          </div>
          
          <div class="section-header">
            <List class="icon" />
            <span>绑定关系列表</span>
          </div>
          
          <div class="binding-table-container">
            <table class="binding-table">
              <thead>
                <tr>
                  <th>系统用户</th>
                  <th>交易账户</th>
                  <th>行情服务</th>
                  <th>交易服务</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="binding in bindingList" 
                  :key="binding.id"
                  :class="{ selected: editingBindingId === binding.id }"
                  @click="selectBinding(binding)"
                >
                  <td>{{ binding.userName }}</td>
                  <td>{{ binding.tradeAccount }}</td>
                  <td>{{ binding.marketService }}</td>
                  <td>{{ binding.tradeService }}</td>
                  <td>
                    <span class="status-badge" :class="binding.status">
                      {{ binding.status === 'active' ? '已启用' : '已停用' }}
                    </span>
                  </td>
                  <td>
                    <button 
                      class="binding-action-btn" 
                      @click.stop="toggleBindingStatus(binding.id)"
                    >
                      {{ binding.status === 'active' ? '停用' : '启用' }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <div v-if="activeTab === 'permission'" class="settings-section">
          <div class="permission-container">
            <div class="user-select-section">
              <div class="section-header">
                <User class="icon" />
                <span>选择用户</span>
              </div>
              
              <div class="user-table">
                <table>
                  <thead>
                    <tr>
                      <th>选择</th>
                      <th>用户名</th>
                      <th>姓名</th>
                      <th>角色</th>
                      <th>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr 
                      v-for="user in systemUsers" 
                      :key="user.id"
                      :class="{ active: selectedUserIdForPermission === user.id }"
                      @click="selectUserForPermission(user.id)"
                    >
                      <td>
                        <input 
                          type="radio" 
                          :checked="selectedUserIdForPermission === user.id" 
                          :value="user.id"
                          name="userSelect"
                        />
                      </td>
                      <td>{{ user.username }}</td>
                      <td>{{ user.name }}</td>
                      <td>
                        <span class="role-tag" :class="user.role">
                          {{ roleOptions.find(r => r.value === user.role)?.label }}
                        </span>
                      </td>
                      <td>
                        <span class="status-tag" :class="user.status">
                          {{ user.status === 'active' ? '启用' : '禁用' }}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              <div v-if="selectedUser" class="selected-user-info">
                <span class="label">当前选择：</span>
                <span class="value">{{ selectedUser.name }}</span>
                <span class="username">({{ selectedUser.username }})</span>
              </div>
            </div>
            
            <div class="permission-settings-section">
              <div class="section-header permission-header">
                <Key class="icon" />
                <span>权限模块配置</span>
                <div class="permission-actions">
                  <button class="action-btn mini-btn" @click="selectAllPermissions">全选</button>
                  <button class="action-btn mini-btn" @click="clearAllPermissions">清空</button>
                  <button class="action-btn mini-btn reset-btn" @click="resetUserPermissions">重置</button>
                </div>
              </div>
              
              <div v-if="selectedUser" class="permission-modules">
                <div class="permission-horizontal-list">
                  <div 
                    v-for="module in permissionModules" 
                    :key="module.id"
                    class="permission-item"
                  >
                    <span class="permission-label">{{ module.name }}</span>
                    <div 
                      class="permission-switch"
                      :class="{ active: currentUserPermissions[module.id] }"
                      @click="togglePermission(module.id)"
                    >
                      <div class="switch-thumb"></div>
                    </div>
                  </div>
                </div>
                <div class="permission-description-panel">
                  <div class="panel-header">
                    <span class="panel-title">模块说明</span>
                    <span class="panel-count">已选择 {{ Object.values(currentUserPermissions).filter(Boolean).length }} / {{ permissionModules.length }}</span>
                  </div>
                  <div class="description-content">
                    <div v-for="module in permissionModules" :key="module.id" class="description-item">
                      <span class="description-name" :class="{ active: currentUserPermissions[module.id] }">{{ module.name }}</span>
                      <span class="description-text">{{ module.description }}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div v-else class="empty-state">
                <User class="empty-icon" />
                <p>请从左侧选择一个用户</p>
                <p class="empty-hint">选择用户后可配置其权限模块</p>
              </div>
              
              <div v-if="selectedUser" class="permission-footer">
                <button class="binding-btn" @click="saveUserPermissions">保存权限配置</button>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="activeTab === 'user'" class="settings-section">
          <div class="section-header server-section-header">
            <User class="icon" />
            <span>系统用户管理</span>
            <div class="section-actions">
              <button class="action-btn add-btn" @click="openUserModal()">新增</button>
              <button class="action-btn delete-btn" @click="deleteUsers">删除</button>
            </div>
          </div>
          
          <div class="server-table-container">
            <table class="server-table">
              <thead>
                <tr>
                  <th>
                    <input 
                      type="checkbox" 
                      :checked="selectedUserIds.length === systemUsers.length && systemUsers.length > 0" 
                      @change="toggleUserSelectAll"
                    />
                  </th>
                  <th>用户名</th>
                  <th>姓名</th>
                  <th>角色</th>
                  <th>邮箱</th>
                  <th>状态</th>
                  <th>创建时间</th>
                  <th>登录状态</th>
                  <th>最后登录时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in systemUsers" :key="user.id">
                  <td>
                    <input 
                      type="checkbox" 
                      :checked="selectedUserIds.includes(user.id)" 
                      @click="toggleUserSelect(user.id)"
                    />
                  </td>
                  <td>{{ user.username }}</td>
                  <td>{{ user.name }}</td>
                  <td>
                    <span class="role-tag" :class="user.role">
                      {{ roleOptions.find(r => r.value === user.role)?.label }}
                    </span>
                  </td>
                  <td>{{ user.email }}</td>
                  <td>
                    <span class="status-tag" :class="user.status">
                      {{ user.status === 'active' ? '启用' : '禁用' }}
                    </span>
                  </td>
                  <td>{{ user.createTime }}</td>
                  <td>
                    <span class="login-status-badge" :class="user.loginStatus">
                      {{ user.loginStatus === 'online' ? '在线' : '离线' }}
                    </span>
                  </td>
                  <td>{{ user.lastLoginTime || '-' }}</td>
                  <td>
                    <button class="table-action-btn edit-btn" @click="openUserModal(user.id)">编辑</button>
                    <button 
                      class="table-action-btn" 
                      :class="user.status === 'active' ? 'disable-btn' : 'enable-btn'"
                      @click="toggleUserStatus(user.id)"
                    >
                      {{ user.status === 'active' ? '禁用' : '启用' }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div v-if="showUserModal" class="modal-overlay" @click.self="showUserModal = false">
            <div class="modal-content">
              <div class="modal-header">
                <span class="modal-title">{{ editingUserId ? '编辑用户' : '新增用户' }}</span>
                <button class="modal-close" @click="showUserModal = false">×</button>
              </div>
              <div class="modal-body">
                <div class="form-group">
                  <label>用户名</label>
                  <input 
                    v-model="newUser.username" 
                    type="text" 
                    class="modal-input"
                    placeholder="请输入用户名"
                    :disabled="!!editingUserId"
                  />
                </div>
                <div class="form-group">
                  <label>姓名</label>
                  <input 
                    v-model="newUser.name" 
                    type="text" 
                    class="modal-input"
                    placeholder="请输入姓名"
                  />
                </div>
                <div class="form-group">
                  <label>邮箱</label>
                  <input 
                    v-model="newUser.email" 
                    type="email" 
                    class="modal-input"
                    placeholder="请输入邮箱"
                  />
                </div>
                <div class="form-group">
                  <label>手机号</label>
                  <input 
                    v-model="newUser.phone" 
                    type="tel" 
                    class="modal-input"
                    placeholder="请输入手机号"
                  />
                </div>
                <div class="form-group">
                  <label>角色</label>
                  <select v-model="newUser.role" class="modal-select">
                    <option v-for="role in roleOptions" :key="role.value" :value="role.value">
                      {{ role.label }}
                    </option>
                  </select>
                </div>
              </div>
              <div class="modal-footer">
                <button class="modal-btn cancel" @click="showUserModal = false">取消</button>
                <button class="modal-btn confirm" @click="saveUser">确定</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Setting, Monitor, User, Link, List, Brush, Key } from '@element-plus/icons-vue'

const activeTab = ref('general')

const tabs = [
  { id: 'general', name: '基础配置', icon: Setting },
  { id: 'market', name: '行情配置', icon: Monitor },
  { id: 'trade', name: '交易配置', icon: Monitor },
  { id: 'account', name: '账户配置', icon: User },
  { id: 'permission', name: '权限配置', icon: Key },
  { id: 'user', name: '用户配置', icon: User }
]

const hasChanges = ref(false)

const generalSettings = ref({
  autoLogin: false,
  autoUpdate: true,
  loginTimeout: 30,
  logPath: 'C:\\VT2.0\\logs',
  showSupport: true
})

const marketSettings = ref({
  refreshInterval: 3,
  upColor: '#ef4444',
  downColor: '#22c55e',
  flatColor: '#9ca3af',
  defaultKlinePeriod: 'day',
  defaultSort: 'volume'
})

const marketServers = ref([
  { id: '1', name: '主服务器', host: '192.168.1.100', port: 5173, protocol: 'TCP', status: 'active', default: true },
  { id: '2', name: '备用服务器1', host: '192.168.1.101', port: 5173, protocol: 'TCP', status: 'active', default: false },
  { id: '3', name: '备用服务器2', host: '192.168.1.102', port: 5173, protocol: 'TCP', status: 'inactive', default: false }
])

const showAddServerModal = ref(false)
const selectedServerIds = ref<string[]>([])

const newServer = ref({
  name: '',
  host: '',
  port: 5173,
  protocol: 'TCP'
})

function openAddServerModal() {
  newServer.value = { name: '', host: '', port: 5173, protocol: 'TCP' }
  showAddServerModal.value = true
}

function addServer() {
  if (!newServer.value.name || !newServer.value.host) {
    ElMessage.error('请填写服务器名称和地址')
    return
  }
  
  const newId = String(parseInt(marketServers.value[marketServers.value.length - 1]?.id || '0') + 1)
  marketServers.value.push({
    id: newId,
    name: newServer.value.name,
    host: newServer.value.host,
    port: newServer.value.port,
    protocol: newServer.value.protocol,
    status: 'active',
    default: false
  })
  
  showAddServerModal.value = false
  ElMessage.success('服务器添加成功')
  hasChanges.value = true
}

function deleteServers() {
  if (selectedServerIds.value.length === 0) {
    ElMessage.warning('请选择要删除的服务器')
    return
  }
  
  ElMessageBox.confirm(
    `确定要删除选中的 ${selectedServerIds.value.length} 个服务器吗？`,
    '确认删除',
    { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    marketServers.value = marketServers.value.filter(s => !selectedServerIds.value.includes(s.id))
    selectedServerIds.value = []
    ElMessage.success('删除成功')
    hasChanges.value = true
  }).catch(() => {})
}

function toggleSelectAll() {
  selectedServerIds.value = selectedServerIds.value.length === marketServers.value.length 
    ? [] 
    : marketServers.value.map(s => s.id)
}

function toggleSelect(id: string) {
  const index = selectedServerIds.value.indexOf(id)
  if (index > -1) {
    selectedServerIds.value.splice(index, 1)
  } else {
    selectedServerIds.value.push(id)
  }
}

const tradeSettings = ref({
  defaultPriceType: 'limit',
  defaultOffset: 'open',
  quantityStep: 1,
  largeOrderThreshold: 100,
  marketOrderWarning: true,
  defaultCloseQuantity: 'all'
})

const tradeServers = ref([
  { id: '1', name: '交易主服务器', host: '192.168.1.200', port: 5173, protocol: 'TCP', status: 'active', default: true },
  { id: '2', name: '交易备用1', host: '192.168.1.201', port: 5173, protocol: 'TCP', status: 'active', default: false },
  { id: '3', name: '交易备用2', host: '192.168.1.202', port: 5173, protocol: 'TCP', status: 'inactive', default: false }
])

const showAddTradeServerModal = ref(false)
const selectedTradeServerIds = ref<string[]>([])

const newTradeServer = ref({
  name: '',
  host: '',
  port: 5173,
  protocol: 'TCP'
})

function openAddTradeServerModal() {
  newTradeServer.value = { name: '', host: '', port: 5173, protocol: 'TCP' }
  showAddTradeServerModal.value = true
}

function addTradeServer() {
  if (!newTradeServer.value.name || !newTradeServer.value.host) {
    ElMessage.error('请填写服务器名称和地址')
    return
  }
  
  const newId = String(parseInt(tradeServers.value[tradeServers.value.length - 1]?.id || '0') + 1)
  tradeServers.value.push({
    id: newId,
    name: newTradeServer.value.name,
    host: newTradeServer.value.host,
    port: newTradeServer.value.port,
    protocol: newTradeServer.value.protocol,
    status: 'active',
    default: false
  })
  
  showAddTradeServerModal.value = false
  ElMessage.success('服务器添加成功')
  hasChanges.value = true
}

function deleteTradeServers() {
  if (selectedTradeServerIds.value.length === 0) {
    ElMessage.warning('请选择要删除的服务器')
    return
  }
  
  ElMessageBox.confirm(
    `确定要删除选中的 ${selectedTradeServerIds.value.length} 个服务器吗？`,
    '确认删除',
    { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    tradeServers.value = tradeServers.value.filter(s => !selectedTradeServerIds.value.includes(s.id))
    selectedTradeServerIds.value = []
    ElMessage.success('删除成功')
    hasChanges.value = true
  }).catch(() => {})
}

function toggleTradeSelectAll() {
  selectedTradeServerIds.value = selectedTradeServerIds.value.length === tradeServers.value.length 
    ? [] 
    : tradeServers.value.map(s => s.id)
}

function toggleTradeSelect(id: string) {
  const index = selectedTradeServerIds.value.indexOf(id)
  if (index > -1) {
    selectedTradeServerIds.value.splice(index, 1)
  } else {
    selectedTradeServerIds.value.push(id)
  }
}

const tradeAccounts = ref([
  { id: '1', accountNo: 'CTP001', broker: '中信期货', status: 'active' },
  { id: '2', accountNo: 'CTP002', broker: '国泰君安', status: 'active' },
  { id: '3', accountNo: 'CTP003', broker: '银河期货', status: 'inactive' }
])

const marketServices = ref([
  { id: '1', name: 'CTP行情服务', host: '192.168.1.100', port: 5173, status: 'active' },
  { id: '2', name: 'CTP行情服务(备)', host: '192.168.1.101', port: 5173, status: 'active' }
])

const tradeServices = ref([
  { id: '1', name: 'CTP交易服务', host: '192.168.1.200', port: 5173, status: 'active' },
  { id: '2', name: 'CTP交易服务(备)', host: '192.168.1.201', port: 5173, status: 'active' }
])

const bindingSettings = ref({
  userId: '',
  tradeAccountIds: [] as string[],
  marketServiceIds: [] as string[],
  tradeServiceIds: [] as string[]
})

const bindingList = ref([
  { id: '1', userName: 'admin', tradeAccount: 'CTP001', marketService: 'CTP行情服务', tradeService: 'CTP交易服务', status: 'active' },
  { id: '2', userName: 'trader001', tradeAccount: 'CTP002', marketService: 'CTP行情服务', tradeService: 'CTP交易服务(备)', status: 'active' },
  { id: '3', userName: 'trader002', tradeAccount: 'CTP001, CTP002', marketService: 'CTP行情服务, CTP行情服务(备)', tradeService: 'CTP交易服务', status: 'inactive' }
])

function saveBinding() {
  if (!bindingSettings.value.userId || bindingSettings.value.tradeAccountIds.length === 0 || 
      bindingSettings.value.marketServiceIds.length === 0 || bindingSettings.value.tradeServiceIds.length === 0) {
    ElMessage.error('请完整填写所有绑定信息')
    return
  }
  
  const user = systemUsers.value.find(u => u.id === bindingSettings.value.userId)
  if (!user) {
    ElMessage.error('系统用户信息有误')
    return
  }
  
  const accounts = tradeAccounts.value.filter(a => bindingSettings.value.tradeAccountIds.includes(a.id))
  const markets = marketServices.value.filter(m => bindingSettings.value.marketServiceIds.includes(m.id))
  const trades = tradeServices.value.filter(t => bindingSettings.value.tradeServiceIds.includes(t.id))
  
  if (accounts.length === 0 || markets.length === 0 || trades.length === 0) {
    ElMessage.error('绑定信息有误')
    return
  }
  
  if (editingBindingId.value) {
    const index = bindingList.value.findIndex(b => b.id === editingBindingId.value)
    if (index > -1) {
      bindingList.value[index] = {
        ...bindingList.value[index],
        userName: user.username,
        tradeAccount: accounts.map(a => a.accountNo).join(', '),
        marketService: markets.map(m => m.name).join(', '),
        tradeService: trades.map(t => t.name).join(', ')
      }
    }
    ElMessage.success('绑定关系更新成功')
  } else {
    const newId = String(parseInt(bindingList.value[bindingList.value.length - 1]?.id || '0') + 1)
    bindingList.value.push({
      id: newId,
      userName: user.username,
      tradeAccount: accounts.map(a => a.accountNo).join(', '),
      marketService: markets.map(m => m.name).join(', '),
      tradeService: trades.map(t => t.name).join(', '),
      status: 'active'
    })
    ElMessage.success('绑定成功')
  }
  
  clearBindingForm()
  hasChanges.value = true
}

function toggleBindingStatus(id: string) {
  const binding = bindingList.value.find(b => b.id === id)
  if (binding) {
    binding.status = binding.status === 'active' ? 'inactive' : 'active'
    ElMessage.success(`绑定关系已${binding.status === 'active' ? '启用' : '停用'}`)
    hasChanges.value = true
  }
}

const editingBindingId = ref<string | null>(null)

function selectBinding(binding: typeof bindingList.value[0]) {
  editingBindingId.value = binding.id
  
  const user = systemUsers.value.find(u => u.username === binding.userName)
  bindingSettings.value.userId = user?.id || ''
  
  const accountNos = binding.tradeAccount.split(', ').map(s => s.trim())
  bindingSettings.value.tradeAccountIds = tradeAccounts.value
    .filter(a => accountNos.includes(a.accountNo))
    .map(a => a.id)
  
  const marketNames = binding.marketService.split(', ').map(s => s.trim())
  bindingSettings.value.marketServiceIds = marketServices.value
    .filter(m => marketNames.includes(m.name))
    .map(m => m.id)
  
  const tradeNames = binding.tradeService.split(', ').map(s => s.trim())
  bindingSettings.value.tradeServiceIds = tradeServices.value
    .filter(t => tradeNames.includes(t.name))
    .map(t => t.id)
  
  ElMessage.info('已加载绑定关系，可修改后保存')
}

function clearBindingForm() {
  editingBindingId.value = null
  bindingSettings.value = { userId: '', tradeAccountIds: [], marketServiceIds: [], tradeServiceIds: [] }
}

function toggleMultiSelect(array: string[], id: string) {
  const index = array.indexOf(id)
  if (index > -1) {
    array.splice(index, 1)
  } else {
    array.push(id)
  }
}

const systemUsers = ref([
  { id: '1', username: 'admin', name: '系统管理员', status: 'active', role: 'admin', email: 'admin@vt2.com', phone: '13800138001', createTime: '2024-01-01', loginStatus: 'online', lastLoginTime: '2024-01-15 14:30:25' },
  { id: '2', username: 'trader001', name: '交易员张三', status: 'active', role: 'trader', email: 'trader001@vt2.com', phone: '13800138002', createTime: '2024-01-05', loginStatus: 'online', lastLoginTime: '2024-01-15 14:28:10' },
  { id: '3', username: 'trader002', name: '交易员李四', status: 'active', role: 'trader', email: 'trader002@vt2.com', phone: '13800138003', createTime: '2024-01-10', loginStatus: 'offline', lastLoginTime: '2024-01-14 09:15:30' },
  { id: '4', username: 'analyst001', name: '分析师王五', status: 'active', role: 'analyst', email: 'analyst001@vt2.com', phone: '13800138004', createTime: '2024-02-01', loginStatus: 'offline', lastLoginTime: '2024-01-13 16:45:00' },
  { id: '5', username: 'viewer001', name: '查看用户赵六', status: 'inactive', role: 'viewer', email: 'viewer001@vt2.com', phone: '13800138005', createTime: '2024-03-01', loginStatus: 'offline', lastLoginTime: '2024-03-01 10:00:00' }
])

const roleOptions = [
  { value: 'admin', label: '管理员' },
  { value: 'trader', label: '交易员' },
  { value: 'analyst', label: '分析师' },
  { value: 'viewer', label: '查看者' }
]

const showUserModal = ref(false)
const editingUserId = ref<string | null>(null)
const selectedUserIds = ref<string[]>([])

const newUser = ref({ username: '', name: '', email: '', phone: '', role: 'trader' })

function openUserModal(id?: string) {
  if (id) {
    const user = systemUsers.value.find(u => u.id === id)
    if (user) {
      editingUserId.value = id
      newUser.value = {
        username: user.username,
        name: user.name,
        email: user.email || '',
        phone: user.phone || '',
        role: user.role
      }
    }
  } else {
    editingUserId.value = null
    newUser.value = { username: '', name: '', email: '', phone: '', role: 'trader' }
  }
  showUserModal.value = true
}

function saveUser() {
  if (!newUser.value.username || !newUser.value.name) {
    ElMessage.error('请填写用户名和姓名')
    return
  }

  if (editingUserId.value) {
    const index = systemUsers.value.findIndex(u => u.id === editingUserId.value)
    if (index > -1) {
      systemUsers.value[index] = { ...systemUsers.value[index], ...newUser.value }
    }
    ElMessage.success('用户更新成功')
  } else {
    const newId = String(parseInt(systemUsers.value[systemUsers.value.length - 1]?.id || '0') + 1)
    systemUsers.value.push({
      id: newId,
      ...newUser.value,
      status: 'active',
      createTime: new Date().toISOString().split('T')[0],
      loginStatus: 'offline',
      lastLoginTime: '-'
    })
    ElMessage.success('用户添加成功')
  }

  showUserModal.value = false
  hasChanges.value = true
}

function deleteUsers() {
  if (selectedUserIds.value.length === 0) {
    ElMessage.warning('请选择要删除的用户')
    return
  }

  ElMessageBox.confirm(
    `确定要删除选中的 ${selectedUserIds.value.length} 个用户吗？`,
    '确认删除',
    { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    systemUsers.value = systemUsers.value.filter(u => !selectedUserIds.value.includes(u.id))
    selectedUserIds.value = []
    ElMessage.success('删除成功')
    hasChanges.value = true
  }).catch(() => {})
}

function toggleUserStatus(id: string) {
  const user = systemUsers.value.find(u => u.id === id)
  if (user) {
    user.status = user.status === 'active' ? 'inactive' : 'active'
    ElMessage.success(`用户已${user.status === 'active' ? '启用' : '禁用'}`)
    hasChanges.value = true
  }
}

function toggleUserSelectAll() {
  selectedUserIds.value = selectedUserIds.value.length === systemUsers.value.length 
    ? [] 
    : systemUsers.value.map(u => u.id)
}

function toggleUserSelect(id: string) {
  const index = selectedUserIds.value.indexOf(id)
  if (index > -1) {
    selectedUserIds.value.splice(index, 1)
  } else {
    selectedUserIds.value.push(id)
  }
}

const selectedUserIdForPermission = ref<string>('')

const permissionModules = ref([
  { id: 'market', name: '行情展示', description: '允许查看和配置行情数据', category: 'market' },
  { id: 'trade', name: '手工交易', description: '允许进行手动下单交易操作', category: 'trade' },
  { id: 'query', name: '数据查询', description: '允许查询交易记录和账户信息', category: 'query' },
  { id: 'strategy', name: '自动策略', description: '允许创建和运行自动化策略', category: 'strategy' },
  { id: 'statistics', name: '统计分析', description: '允许查看交易统计和分析报表', category: 'statistics' },
  { id: 'dataPlatform', name: '数据平台', description: '允许访问历史数据和数据服务', category: 'data' },
  { id: 'system', name: '系统管理', description: '允许配置系统参数和查看监控', category: 'system' },
  { id: 'account', name: '账户管理', description: '允许管理交易账户和绑定关系', category: 'system' },
  { id: 'user', name: '用户管理', description: '允许管理系统用户和权限', category: 'system' },
  { id: 'monitor', name: '系统监控', description: '允许查看系统运行状态和日志', category: 'system' }
])

const userPermissions = ref<Record<string, Record<string, boolean>>>({
  '1': { market: true, trade: true, query: true, strategy: true, statistics: true, dataPlatform: true, system: true, account: true, user: true, monitor: true },
  '2': { market: true, trade: true, query: true, strategy: true, statistics: true, dataPlatform: true, system: false, account: false, user: false, monitor: false },
  '3': { market: true, trade: true, query: true, strategy: false, statistics: true, dataPlatform: true, system: false, account: false, user: false, monitor: false },
  '4': { market: true, trade: false, query: true, strategy: false, statistics: true, dataPlatform: true, system: false, account: false, user: false, monitor: false },
  '5': { market: true, trade: false, query: false, strategy: false, statistics: false, dataPlatform: false, system: false, account: false, user: false, monitor: false }
})

const selectedUser = computed(() => {
  return systemUsers.value.find(u => u.id === selectedUserIdForPermission.value) || null
})

const currentUserPermissions = computed(() => {
  if (!selectedUserIdForPermission.value) return {}
  return userPermissions.value[selectedUserIdForPermission.value] || {}
})

function selectUserForPermission(userId: string) {
  selectedUserIdForPermission.value = userId
}

function togglePermission(moduleId: string) {
  if (!selectedUserIdForPermission.value) {
    ElMessage.warning('请先选择用户')
    return
  }
  
  if (!userPermissions.value[selectedUserIdForPermission.value]) {
    userPermissions.value[selectedUserIdForPermission.value] = {}
  }
  
  userPermissions.value[selectedUserIdForPermission.value][moduleId] = 
    !userPermissions.value[selectedUserIdForPermission.value][moduleId]
  
  hasChanges.value = true
}

function saveUserPermissions() {
  if (!selectedUserIdForPermission.value) {
    ElMessage.warning('请先选择用户')
    return
  }
  
  ElMessage.success('用户权限配置已保存')
  hasChanges.value = false
}

function resetUserPermissions() {
  if (!selectedUserIdForPermission.value) {
    ElMessage.warning('请先选择用户')
    return
  }
  
  const user = selectedUser.value
  if (!user) return
  
  const defaultPermissions: Record<string, boolean> = {}
  permissionModules.value.forEach(module => {
    defaultPermissions[module.id] = user.role === 'admin'
  })
  
  userPermissions.value[selectedUserIdForPermission.value] = defaultPermissions
  hasChanges.value = true
  ElMessage.info('已恢复默认权限')
}

function selectAllPermissions() {
  if (!selectedUserIdForPermission.value) {
    ElMessage.warning('请先选择用户')
    return
  }
  
  permissionModules.value.forEach(module => {
    userPermissions.value[selectedUserIdForPermission.value][module.id] = true
  })
  hasChanges.value = true
}

function clearAllPermissions() {
  if (!selectedUserIdForPermission.value) {
    ElMessage.warning('请先选择用户')
    return
  }
  
  permissionModules.value.forEach(module => {
    userPermissions.value[selectedUserIdForPermission.value][module.id] = false
  })
  hasChanges.value = true
}

const klinePeriods = [
  { id: '1min', name: '1分钟' },
  { id: '5min', name: '5分钟' },
  { id: '15min', name: '15分钟' },
  { id: '30min', name: '30分钟' },
  { id: 'hour', name: '1小时' },
  { id: 'day', name: '日线' },
  { id: 'week', name: '周线' },
  { id: 'month', name: '月线' }
]

const sortOptions = [
  { id: 'volume', name: '成交量' },
  { id: 'change', name: '涨跌幅' },
  { id: 'price', name: '价格' },
  { id: 'name', name: '名称' }
]

function saveSettings() {
  ElMessage.success('配置保存成功')
  hasChanges.value = false
}

function resetSettings() {
  ElMessageBox.confirm(
    '确定要恢复所有默认配置吗？',
    '确认重置',
    { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    generalSettings.value = {
      autoLogin: false,
      autoUpdate: true,
      loginTimeout: 30,
      logPath: 'C:\\VT2.0\\logs',
      showSupport: true
    }
    marketSettings.value = {
      refreshInterval: 3,
      upColor: '#ef4444',
      downColor: '#22c55e',
      flatColor: '#9ca3af',
      defaultKlinePeriod: 'day',
      defaultSort: 'volume'
    }
    tradeSettings.value = {
      defaultPriceType: 'limit',
      defaultOffset: 'open',
      quantityStep: 1,
      largeOrderThreshold: 100,
      marketOrderWarning: true,
      defaultCloseQuantity: 'all'
    }
    hasChanges.value = false
    ElMessage.info('已恢复默认配置')
  }).catch(() => {})
}

function handleChange() {
  hasChanges.value = true
}
</script>

<style lang="scss" scoped>
.settings-container {
  width: 100%;
  height: 100%;
  display: flex;
  background: #0a1628;
}

.sidebar {
  width: 220px;
  background: rgba(13, 31, 53, 0.8);
  border-right: 1px solid rgba(0, 212, 255, 0.2);
  display: flex;
  flex-direction: column;
  
  .sidebar-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    font-size: 16px;
    font-weight: 600;
    color: #00d4ff;
    
    .icon {
      width: 20px;
      height: 20px;
    }
  }
  
  .sidebar-menu {
    flex: 1;
    padding: 10px;
    
    .menu-item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 12px 15px;
      background: transparent;
      border: none;
      border-radius: 8px;
      color: rgba(255, 255, 255, 0.6);
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s ease;
      
      &:hover {
        background: rgba(0, 212, 255, 0.1);
        color: #00d4ff;
      }
      
      &.active {
        background: rgba(0, 212, 255, 0.15);
        color: #00d4ff;
        
        .menu-icon {
          color: #00d4ff;
        }
      }
      
      .menu-icon {
        width: 16px;
        height: 16px;
        color: rgba(255, 255, 255, 0.5);
        transition: color 0.3s ease;
      }
    }
  }
}

.content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  
  .content-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 20px;
    background: rgba(13, 31, 53, 0.8);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    
    .title {
      font-size: 16px;
      font-weight: 600;
      color: #fff;
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
      
      .action-btn {
        padding: 8px 20px;
        border-radius: 6px;
        font-size: 13px;
        cursor: pointer;
        transition: all 0.3s ease;
        border: none;
        
        &.cancel {
          background: rgba(255, 255, 255, 0.05);
          color: rgba(255, 255, 255, 0.6);
          
          &:hover {
            background: rgba(255, 255, 255, 0.1);
          }
        }
        
        &.reset {
          background: rgba(245, 158, 11, 0.1);
          color: #f59e0b;
          border: 1px solid rgba(245, 158, 11, 0.3);
          
          &:hover {
            background: rgba(245, 158, 11, 0.2);
          }
        }
        
        &.save {
          background: linear-gradient(135deg, #0099cc 0%, #00d4ff 100%);
          color: #fff;
          
          &:hover:not(:disabled) {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(0, 212, 255, 0.3);
          }
          
          &:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }
        }
        
        &.mini-btn {
          padding: 4px 12px;
          font-size: 12px;
          
          &.reset-btn {
            background: rgba(245, 158, 11, 0.1);
            color: #f59e0b;
          }
        }
      }
    }
  }
}

.settings-content {
  flex: 1;
  overflow: auto;
  padding: 20px;
  
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 4px;
    
    &:hover {
      background: rgba(255, 255, 255, 0.3);
    }
  }
}

.settings-section {
  background: rgba(13, 31, 53, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  
  .section-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-bottom: 15px;
    margin-bottom: 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    
    .icon {
      width: 18px;
      height: 18px;
      color: #00d4ff;
    }
    
    span {
      font-size: 14px;
      font-weight: 600;
      color: #fff;
    }
  }
  
}

.section-header.server-section-header {
  justify-content: space-between;
  
  .section-actions {
    display: flex;
    gap: 10px;
  }
}

.action-btn,
.table-action-btn {
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  
  &.add-btn,
  &.edit-btn {
    background: rgba(0, 212, 255, 0.15);
    color: #00d4ff;
    
    &:hover {
      background: rgba(0, 212, 255, 0.25);
    }
  }
  
  &.delete-btn,
  &.disable-btn {
    background: rgba(239, 68, 68, 0.15);
    color: #ef4444;
    
    &:hover {
      background: rgba(239, 68, 68, 0.25);
    }
  }
  
  &.enable-btn {
    background: rgba(34, 197, 94, 0.15);
    color: #22c55e;
    
    &:hover {
      background: rgba(34, 197, 94, 0.25);
    }
  }
}

.settings-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  
  .form-item {
    display: flex;
    flex-direction: column;
    gap: 8px;
    
    label {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.6);
      font-weight: 500;
      
      &.switch-label {
        display: flex;
        flex-direction: column;
        
        span:first-child {
          font-weight: 600;
          color: rgba(255, 255, 255, 0.8);
        }
        
        .switch-description {
          font-size: 11px;
          color: rgba(255, 255, 255, 0.4);
          font-weight: 400;
        }
      }
    }
    
    .text-input {
      padding: 10px 12px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 6px;
      color: #fff;
      font-size: 13px;
      
      &:focus {
        outline: none;
        border-color: rgba(0, 212, 255, 0.5);
      }
    }
    
    .select-input {
      padding: 10px 12px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 6px;
      color: #fff;
      font-size: 13px;
      cursor: pointer;
      
      &:focus {
        outline: none;
        border-color: rgba(0, 212, 255, 0.5);
      }
    }
    
    .input-with-unit {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .unit {
        font-size: 13px;
        color: rgba(255, 255, 255, 0.5);
      }
    }
    
    .color-picker {
      display: flex;
      align-items: center;
      gap: 10px;
      
      .color-input {
        width: 40px;
        height: 36px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        background: transparent;
      }
      
      .color-value {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.6);
        font-family: monospace;
      }
    }
  }
}

.server-table-container {
  overflow-x: auto;
  margin-top: 10px;
  
  &::-webkit-scrollbar {
    height: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 4px;
  }
}

.server-table {
  width: 100%;
  border-collapse: collapse;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 8px;
  overflow: hidden;
  
  th, td {
    padding: 12px 15px;
    text-align: left;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.7);
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }
  
  th {
    background: rgba(0, 212, 255, 0.05);
    font-weight: 600;
    color: rgba(255, 255, 255, 0.9);
  }
  
  tbody tr {
    transition: background 0.2s ease;
    
    &:hover {
      background: rgba(0, 212, 255, 0.05);
    }
  }
}

.status-badge {
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  
  &.active {
    background: rgba(34, 197, 94, 0.15);
    color: #22c55e;
  }
  
  &.inactive {
    background: rgba(156, 163, 175, 0.15);
    color: #9ca3af;
  }
}

.default-badge {
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  background: rgba(0, 212, 255, 0.15);
  color: #00d4ff;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 90%;
  max-width: 480px;
  background: rgba(13, 31, 53, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  
  .modal-title {
    font-size: 15px;
    font-weight: 600;
    color: #fff;
  }
  
  .modal-close {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: none;
    border-radius: 6px;
    color: rgba(255, 255, 255, 0.5);
    font-size: 20px;
    cursor: pointer;
    transition: all 0.2s ease;
    
    &:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
    }
  }
}

.modal-body {
  padding: 20px;
  
  .form-group {
    margin-bottom: 15px;
    
    label {
      display: block;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.7);
      margin-bottom: 6px;
    }
    
    .modal-input {
      width: 100%;
      padding: 10px 12px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 6px;
      color: #fff;
      font-size: 13px;
      
      &:focus {
        outline: none;
        border-color: rgba(0, 212, 255, 0.5);
      }
      
      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
    
    .modal-select {
      width: 100%;
      padding: 10px 12px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 6px;
      color: #fff;
      font-size: 13px;
      cursor: pointer;
      
      &:focus {
        outline: none;
        border-color: rgba(0, 212, 255, 0.5);
      }
    }
  }
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 15px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  
  .modal-btn {
    padding: 8px 20px;
    border-radius: 6px;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s ease;
    border: none;
    
    &.cancel {
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.6);
      
      &:hover {
        background: rgba(255, 255, 255, 0.1);
      }
    }
    
    &.confirm {
      background: linear-gradient(135deg, #0099cc 0%, #00d4ff 100%);
      color: #fff;
      
      &:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 212, 255, 0.3);
      }
    }
  }
}

.binding-form {
  .binding-form-item {
    margin-bottom: 20px;
    
    label {
      display: block;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.7);
      margin-bottom: 8px;
      font-weight: 500;
      
      .multi-select-hint {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.4);
        font-weight: 400;
      }
    }
    
    .select-input {
      width: 100%;
      max-width: 300px;
    }
    
    .multi-select-container {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 8px;
    }
    
    .multi-select-item {
      padding: 8px 14px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 6px;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.7);
      cursor: pointer;
      transition: all 0.2s ease;
      
      &:hover {
        background: rgba(0, 212, 255, 0.1);
        border-color: rgba(0, 212, 255, 0.3);
      }
      
      &.selected {
        background: rgba(0, 212, 255, 0.15);
        border-color: rgba(0, 212, 255, 0.5);
        color: #00d4ff;
      }
    }
    
    .selected-values {
      margin-top: 8px;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.5);
    }
  }
}

.binding-actions {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  
  .binding-btn {
    padding: 10px 24px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    border: none;
    background: linear-gradient(135deg, #0099cc 0%, #00d4ff 100%);
    color: #fff;
    
    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0, 212, 255, 0.3);
    }
    
    &.cancel-btn {
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.6);
      
      &:hover {
        background: rgba(255, 255, 255, 0.1);
        transform: none;
        box-shadow: none;
      }
    }
  }
}

.binding-table-container {
  overflow-x: auto;
  
  &::-webkit-scrollbar {
    height: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 4px;
  }
}

.binding-table {
  width: 100%;
  border-collapse: collapse;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 8px;
  overflow: hidden;
  
  th, td {
    padding: 12px 15px;
    text-align: left;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.7);
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }
  
  th {
    background: rgba(0, 212, 255, 0.05);
    font-weight: 600;
    color: rgba(255, 255, 255, 0.9);
  }
  
  tbody tr {
    transition: all 0.2s ease;
    cursor: pointer;
    
    &:hover {
      background: rgba(0, 212, 255, 0.05);
    }
    
    &.selected {
      background: rgba(0, 212, 255, 0.1);
    }
  }
  
}

.role-tag {
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  
  &.admin {
    background: rgba(239, 68, 68, 0.15);
    color: #ef4444;
  }
  
  &.trader {
    background: rgba(0, 212, 255, 0.15);
    color: #00d4ff;
  }
  
  &.analyst {
    background: rgba(139, 92, 246, 0.15);
    color: #8b5cf6;
  }
  
  &.viewer {
    background: rgba(156, 163, 175, 0.15);
    color: #9ca3af;
  }
}

.status-tag {
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  
  &.active {
    background: rgba(34, 197, 94, 0.15);
    color: #22c55e;
  }
  
  &.inactive {
    background: rgba(156, 163, 175, 0.15);
    color: #9ca3af;
  }
}

.login-status-badge {
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  
  &.online {
    background: rgba(34, 197, 94, 0.15);
    color: #22c55e;
    
    &::before {
      content: '';
      display: inline-block;
      width: 6px;
      height: 6px;
      background: #22c55e;
      border-radius: 50%;
      margin-right: 5px;
      animation: pulse 2s infinite;
    }
  }
  
  &.offline {
    background: rgba(156, 163, 175, 0.15);
    color: #9ca3af;
    
    &::before {
      content: '';
      display: inline-block;
      width: 6px;
      height: 6px;
      background: #9ca3af;
      border-radius: 50%;
      margin-right: 5px;
    }
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.permission-container {
  display: flex;
  gap: 20px;
  height: 600px;
}

.user-select-section {
  width: 480px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 10px;
  overflow: hidden;
  
  .section-header {
    padding: 15px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    
    .icon {
      width: 16px;
      height: 16px;
    }
  }
  
  .user-table {
    flex: 1;
    overflow: auto;
    
    table {
      width: 100%;
      border-collapse: collapse;
      
      th, td {
        padding: 10px 12px;
        text-align: left;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.6);
        border-bottom: 1px solid rgba(255, 255, 255, 0.03);
      }
      
      th {
        background: rgba(0, 212, 255, 0.05);
        font-weight: 600;
        color: rgba(255, 255, 255, 0.8);
        font-size: 11px;
      }
      
      tbody tr {
        cursor: pointer;
        transition: background 0.2s ease;
        
        &:hover {
          background: rgba(0, 212, 255, 0.05);
        }
        
        &.active {
          background: rgba(0, 212, 255, 0.1);
        }
        
        td:first-child input {
          cursor: pointer;
        }
      }
    }
  }
  
  .selected-user-info {
    padding: 12px 15px;
    background: rgba(0, 212, 255, 0.05);
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    
    .label {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.5);
    }
    
    .value {
      font-size: 13px;
      font-weight: 600;
      color: #00d4ff;
      margin-left: 5px;
    }
    
    .username {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.4);
      margin-left: 5px;
    }
  }
}

.permission-settings-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 10px;
  overflow: hidden;
  
  .permission-header {
    justify-content: space-between;
    padding: 15px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    
    .permission-actions {
      display: flex;
      gap: 8px;
    }
  }
  
  .permission-modules {
    flex: 1;
    overflow: auto;
    padding: 15px;
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  
  .permission-horizontal-list {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
    padding: 15px;
    background: rgba(255, 255, 255, 0.02);
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.05);
  }
  
  .permission-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.05);
    transition: all 0.2s ease;
    
    &:hover {
      background: rgba(0, 212, 255, 0.05);
      border-color: rgba(0, 212, 255, 0.2);
    }
  }
  
  .permission-label {
    font-size: 13px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.8);
    white-space: nowrap;
  }
  
  .permission-switch {
    width: 44px;
    height: 24px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    cursor: pointer;
    position: relative;
    transition: background 0.3s ease;
    
    &.active {
      background: linear-gradient(135deg, #0099cc 0%, #00d4ff 100%);
      
      .switch-thumb {
        transform: translateX(20px);
      }
    }
    
    .switch-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 20px;
      height: 20px;
      background: #fff;
      border-radius: 50%;
      transition: transform 0.3s ease;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
    }
  }
  
  .permission-description-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: rgba(255, 255, 255, 0.02);
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.05);
    overflow: hidden;
    
    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 15px;
      background: rgba(0, 212, 255, 0.05);
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      
      .panel-title {
        font-size: 13px;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.9);
      }
      
      .panel-count {
        font-size: 12px;
        color: #00d4ff;
        background: rgba(0, 212, 255, 0.1);
        padding: 4px 10px;
        border-radius: 10px;
      }
    }
    
    .description-content {
      flex: 1;
      overflow: auto;
      padding: 12px 15px;
    }
    
    .description-item {
      display: flex;
      gap: 12px;
      padding: 8px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.03);
      
      &:last-child {
        border-bottom: none;
      }
      
      .description-name {
        font-size: 12px;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.5);
        width: 80px;
        flex-shrink: 0;
        
        &.active {
          color: #00d4ff;
        }
      }
      
      .description-text {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.4);
        flex: 1;
      }
    }
  }
  
  .empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: rgba(255, 255, 255, 0.4);
    
    .empty-icon {
      width: 48px;
      height: 48px;
      margin-bottom: 12px;
      opacity: 0.5;
    }
    
    p {
      margin: 4px 0;
      font-size: 13px;
      
      &.empty-hint {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.3);
      }
    }
  }
  
  .permission-footer {
    padding: 15px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    justify-content: flex-end;
    
    .binding-btn {
      padding: 10px 24px;
    }
  }
}
</style>