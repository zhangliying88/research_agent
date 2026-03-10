// 全局变量
const API_BASE_URL = 'http://localhost:8000/api/chat';
let currentSessionId = null;
let sessions = [];
let currentSessionMessages = [];

// DOM 元素
document.addEventListener('DOMContentLoaded', function() {
    // 初始化
    initCurrentTime();
    checkConnection();
    loadSessions();
    
    // 事件监听器
    document.getElementById('createSessionBtn').addEventListener('click', showCreateSessionModal);
    document.getElementById('createSessionFromEmpty').addEventListener('click', showCreateSessionModal);
    document.getElementById('searchSessions').addEventListener('input', filterSessions);
    
    // 会话操作
    // document.getElementById('editSessionBtn').addEventListener('click', showEditSessionModal);
    // document.getElementById('deleteSessionBtn').addEventListener('click', confirmDeleteSession);
    document.getElementById('clearMessagesBtn').addEventListener('click', confirmClearMessages);
    
    // 消息操作
    document.getElementById('addMessageBtn').addEventListener('click', addMessage);
    
    // 模态框操作
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    document.getElementById('cancelModalBtn').addEventListener('click', closeModal);
    document.getElementById('saveSessionBtn').addEventListener('click', saveSession);
    
    document.getElementById('closeConfirmBtn').addEventListener('click', closeConfirmModal);
    document.getElementById('cancelConfirmBtn').addEventListener('click', closeConfirmModal);
    document.getElementById('confirmActionBtn').addEventListener('click', executeConfirmedAction);
    
    // 点击模态框背景关闭
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                if (this.id === 'sessionModal') closeModal();
                if (this.id === 'confirmModal') closeConfirmModal();
            }
        });
    });
});

// 工具函数：显示通知
function showNotification(message, type = 'info') {
    const notifications = document.getElementById('notifications');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 
                 type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle';
    
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    notifications.appendChild(notification);
    
    // 自动移除通知
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
    
    // 点击关闭
    notification.querySelector('.notification-close').addEventListener('click', function() {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    });
}

// 工具函数：格式化时间
function formatDateTime(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// 工具函数：显示加载状态
function showLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = '<div class="loading-sessions"><i class="fas fa-spinner fa-spin"></i> 加载中...</div>';
    }
}

// 初始化当前时间显示
function initCurrentTime() {
    function updateTime() {
        const now = new Date();
        const timeString = now.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        document.getElementById('currentTime').textContent = timeString;
    }
    
    updateTime();
    setInterval(updateTime, 1000);
}

// 检查后端连接状态
async function checkConnection() {
    const statusElement = document.getElementById('connectionStatus');
    const statusDot = statusElement.querySelector('.status-dot');
    const statusText = statusElement.querySelector('.status-text');
    
    try {
        const response = await fetch(`${API_BASE_URL}/sessions`, { method: 'GET' });
        if (response.ok) {
            statusDot.classList.add('connected');
            statusText.textContent = '已连接';
            statusDot.style.animation = 'none';
        } else {
            throw new Error('连接失败');
        }
    } catch (error) {
        statusDot.classList.remove('connected');
        statusText.textContent = '连接失败';
        showNotification('无法连接到后端服务器，请检查后端是否已启动', 'error');
    }
}

// 加载所有会话
async function loadSessions() {
    showLoading('sessionsList');
    
    try {
        const response = await fetch(`${API_BASE_URL}/sessions`);
        if (!response.ok) throw new Error('加载会话失败');
        
        sessions = await response.json();
        renderSessionsList(sessions);
        updateStats();
        
        // 如果有会话，选择第一个
        if (sessions.length > 0 && !currentSessionId) {
            selectSession(sessions[0].id);
        }
    } catch (error) {
        console.error('加载会话失败:', error);
        showNotification('加载会话失败: ' + error.message, 'error');
        document.getElementById('sessionsList').innerHTML = 
            '<div class="loading-sessions"><i class="fas fa-exclamation-circle"></i> 加载失败</div>';
    }
}

// 渲染会话列表
function renderSessionsList(sessionsToRender) {
    const sessionsList = document.getElementById('sessionsList');
    
    if (sessionsToRender.length === 0) {
        sessionsList.innerHTML = '<div class="loading-sessions"><i class="fas fa-inbox"></i> 没有会话</div>';
        return;
    }
    
    sessionsList.innerHTML = sessionsToRender.map(session => `
        <div class="session-item ${session.id === currentSessionId ? 'active' : ''}" 
             data-session-id="${session.id}">
            <div class="session-item-header">
                <div class="session-item-title">${session.title || '新的会话'}</div>
                <div class="session-item-actions">
                    <button class="btn-icon edit-session-btn" title="编辑" data-session-id="${session.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete-session-btn" title="删除" data-session-id="${session.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="session-item-meta">
                <div class="session-item-date">
                    <i class="fas fa-clock"></i>
                    <span>${formatDateTime(session.updated_at)}</span>
                </div>
                <div class="session-item-messages">
                    <i class="fas fa-message"></i>
                    <span>${session.messages ? session.messages.length : 0} 条消息</span>
                </div>
            </div>
        </div>
    `).join('');
    
    // 添加事件监听器
    document.querySelectorAll('.session-item').forEach(item => {
        item.addEventListener('click', function(e) {
            if (!e.target.closest('.btn-icon')) {
                const sessionId = this.dataset.sessionId;
                selectSession(sessionId);
            }
        });
    });
    
    document.querySelectorAll('.edit-session-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const sessionId = this.dataset.sessionId;
            showEditSessionModal(sessionId);
        });
    });
    
    document.querySelectorAll('.delete-session-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const sessionId = this.dataset.sessionId;
            confirmDeleteSession(sessionId);
        });
    });
}

// 过滤会话
function filterSessions() {
    const searchTerm = document.getElementById('searchSessions').value.toLowerCase();
    const filteredSessions = sessions.filter(session => 
        session.title.toLowerCase().includes(searchTerm)
    );
    renderSessionsList(filteredSessions);
}

// 选择会话
async function selectSession(sessionId) {
    currentSessionId = sessionId;
    
    // 更新会话列表的活跃状态
    document.querySelectorAll('.session-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.sessionId === sessionId) {
            item.classList.add('active');
        }
    });
    
    // 加载会话详情
    await loadSessionDetail(sessionId);
    
    // 显示会话详情区域
    document.getElementById('emptyState').style.display = 'none';
    document.getElementById('sessionActive').style.display = 'flex';
}

// 加载会话详情
async function loadSessionDetail(sessionId) {
    try {
        // 获取会话信息
        const sessionResponse = await fetch(`${API_BASE_URL}/sessions/${sessionId}`);
        if (!sessionResponse.ok) throw new Error('加载会话详情失败');
        
        const session = await sessionResponse.json();
        
        // 更新会话标题和元数据
        document.getElementById('sessionTitle').textContent = session.title || '新的会话';
        document.getElementById('sessionCreatedAt').textContent = formatDateTime(session.created_at);
        document.getElementById('sessionUpdatedAt').textContent = formatDateTime(session.updated_at);
        
        // 获取消息
        const messagesResponse = await fetch(`${API_BASE_URL}/sessions/${sessionId}/messages`);
        if (messagesResponse.ok) {
            currentSessionMessages = await messagesResponse.json();
            document.getElementById('sessionMessageCount').textContent = currentSessionMessages.length;
            renderMessagesList(currentSessionMessages);
        } else {
            currentSessionMessages = [];
            document.getElementById('sessionMessageCount').textContent = '0';
            renderMessagesList([]);
        }
        
    } catch (error) {
        console.error('加载会话详情失败:', error);
        showNotification('加载会话详情失败: ' + error.message, 'error');
    }
}

// 渲染消息列表
function renderMessagesList(messages) {
    const messagesList = document.getElementById('messagesList');
    
    if (messages.length === 0) {
        messagesList.innerHTML = `
            <div class="empty-messages">
                <i class="fas fa-comment-slash"></i>
                <p>此会话还没有消息</p>
            </div>
        `;
        return;
    }
    
    messagesList.innerHTML = messages.map(message => `
        <div class="message-item ${message.role}">
            <div class="message-header">
                <div class="message-role">${message.role}</div>
                <div class="message-time">${formatDateTime(message.created_at)}</div>
            </div>
            <div class="message-content">${message.content}</div>
        </div>
    `).join('');
    
    // 滚动到底部
    messagesList.scrollTop = messagesList.scrollHeight;
}

// 更新统计信息
function updateStats() {
    document.getElementById('totalSessions').textContent = sessions.length;
    
    const totalMessages = sessions.reduce((total, session) => {
        return total + (session.messages ? session.messages.length : 0);
    }, 0);
    
    document.getElementById('totalMessages').textContent = totalMessages;
}

// 会话模态框相关函数
let modalMode = 'create'; // 'create' 或 'edit'
let editingSessionId = null;

function showCreateSessionModal() {
    modalMode = 'create';
    document.getElementById('modalTitle').textContent = '创建新会话';
    document.getElementById('sessionTitleInput').value = '';
    document.getElementById('sessionModal').classList.add('active');
    document.getElementById('sessionTitleInput').focus();
}

function showEditSessionModal(sessionId = null) {
    if (!sessionId) sessionId = currentSessionId;
    if (!sessionId) return;
    
    const session = sessions.find(s => s.id === sessionId);
    if (!session) return;
    
    modalMode = 'edit';
    editingSessionId = sessionId;
    document.getElementById('modalTitle').textContent = '编辑会话';
    document.getElementById('sessionTitleInput').value = session.title || '';
    document.getElementById('sessionModal').classList.add('active');
    document.getElementById('sessionTitleInput').focus();
}

function closeModal() {
    document.getElementById('sessionModal').classList.remove('active');
    modalMode = 'create';
    editingSessionId = null;
}

async function saveSession() {
    const titleInput = document.getElementById('sessionTitleInput');
    const title = titleInput.value.trim();
    
    if (modalMode === 'create') {
        await createSession(title);
    } else if (modalMode === 'edit') {
        await updateSession(editingSessionId, title);
    }
    
    closeModal();
}

// 创建新会话
async function createSession(title) {
    try {
        const response = await fetch(`${API_BASE_URL}/sessions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title })
        });
        
        if (!response.ok) throw new Error('创建会话失败');
        
        const newSession = await response.json();
        showNotification('会话创建成功', 'success');
        
        // 重新加载会话列表
        await loadSessions();
        
        // 选择新创建的会话
        selectSession(newSession.id);
        
    } catch (error) {
        console.error('创建会话失败:', error);
        showNotification('创建会话失败: ' + error.message, 'error');
    }
}

// 更新会话
async function updateSession(sessionId, title) {
    try {
        const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title })
        });
        
        if (!response.ok) throw new Error('更新会话失败');
        
        const updatedSession = await response.json();
        showNotification('会话更新成功', 'success');
        
        // 重新加载会话列表
        await loadSessions();
        
        // 如果当前正在编辑这个会话，更新显示
        if (currentSessionId === sessionId) {
            await loadSessionDetail(sessionId);
        }
        
    } catch (error) {
        console.error('更新会话失败:', error);
        showNotification('更新会话失败: ' + error.message, 'error');
    }
}

// 确认删除会话
function confirmDeleteSession(sessionId = null) {
    if (!sessionId) sessionId = currentSessionId;
    if (!sessionId) return;
    
    const session = sessions.find(s => s.id === sessionId);
    if (!session) return;
    
    window.confirmAction = {
        type: 'deleteSession',
        sessionId,
        sessionTitle: session.title || '新的会话'
    };
    
    document.getElementById('confirmMessage').textContent = 
        `确定要删除会话"${session.title || '新的会话'}"吗？此操作将删除该会话的所有消息且无法恢复。`;
    
    document.getElementById('confirmModal').classList.add('active');
}

// 确认清空消息
function confirmClearMessages() {
    if (!currentSessionId) return;
    
    window.confirmAction = {
        type: 'clearMessages',
        sessionId: currentSessionId
    };
    
    document.getElementById('confirmMessage').textContent = 
        '确定要清空此会话的所有消息吗？此操作无法恢复。';
    
    document.getElementById('confirmModal').classList.add('active');
}

function closeConfirmModal() {
    document.getElementById('confirmModal').classList.remove('active');
    window.confirmAction = null;
}

// 执行确认的操作
async function executeConfirmedAction() {
    if (!window.confirmAction) {
        closeConfirmModal();
        return;
    }
    
    const { type, sessionId, sessionTitle } = window.confirmAction;
    
    try {
        if (type === 'deleteSession') {
            await deleteSession(sessionId);
        } else if (type === 'clearMessages') {
            await clearMessages(sessionId);
        }
        
        showNotification(`操作成功`, 'success');
        closeConfirmModal();
        
    } catch (error) {
        console.error('操作失败:', error);
        showNotification('操作失败: ' + error.message, 'error');
        closeConfirmModal();
    }
}

// 删除会话
async function deleteSession(sessionId) {
    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}`, {
        method: 'DELETE'
    });
    
    if (!response.ok) throw new Error('删除会话失败');
    
    // 如果删除的是当前会话，清空会话详情区域
    if (currentSessionId === sessionId) {
        currentSessionId = null;
        document.getElementById('emptyState').style.display = 'flex';
        document.getElementById('sessionActive').style.display = 'none';
    }
    
    // 重新加载会话列表
    await loadSessions();
}

// 清空消息
async function clearMessages(sessionId) {
    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/messages`, {
        method: 'DELETE'
    });
    
    if (!response.ok) throw new Error('清空消息失败');
    
    // 重新加载会话详情
    await loadSessionDetail(sessionId);
}

// 添加消息
async function addMessage() {
    if (!currentSessionId) {
        showNotification('请先选择一个会话', 'warning');
        return;
    }
    
    const role = document.getElementById('messageRole').value;
    const content = document.getElementById('messageContent').value.trim();
    
    if (!content) {
        showNotification('请输入消息内容', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/sessions/${currentSessionId}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                session_id: currentSessionId,
                role,
                content
            })
        });
        
        if (!response.ok) throw new Error('发送消息失败');
        
        const newMessage = await response.json();
        
        // 清空输入框
        document.getElementById('messageContent').value = '';
        
        // 重新加载会话详情
        await loadSessionDetail(currentSessionId);
        
        // 重新加载会话列表以更新消息数量
        await loadSessions();
        
        showNotification('消息发送成功', 'success');
        
    } catch (error) {
        console.error('发送消息失败:', error);
        showNotification('发送消息失败: ' + error.message, 'error');
    }
}

// 键盘快捷键支持
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + N 创建新会话
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        showCreateSessionModal();
    }
    
    // Esc 关闭模态框
    if (e.key === 'Escape') {
        if (document.getElementById('sessionModal').classList.contains('active')) {
            closeModal();
        }
        if (document.getElementById('confirmModal').classList.contains('active')) {
            closeConfirmModal();
        }
    }
});