
// --- Simple "Database" simulation using LocalStorage ---
const DB_VERSION = 1;

class DB {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem('wb_admins')) {
            // Default Admin
            const admin = {
                id: 'admin_01',
                username: 'admin',
                password: 'adminpassword', // In real app, hash this!
                role: 'admin'
            };
            localStorage.setItem('wb_admins', JSON.stringify([admin]));
        }
        if (!localStorage.getItem('wb_users')) {
            localStorage.setItem('wb_users', JSON.stringify([]));
        }
        if (!localStorage.getItem('wb_posts')) {
            localStorage.setItem('wb_posts', JSON.stringify([]));
        }
    }

    getAdmins() {
        return JSON.parse(localStorage.getItem('wb_admins') || '[]');
    }

    getUsers() {
        return JSON.parse(localStorage.getItem('wb_users') || '[]');
    }

    saveUser(user) {
        const users = this.getUsers();
        users.push(user);
        localStorage.setItem('wb_users', JSON.stringify(users));
    }

    getPosts() {
        return JSON.parse(localStorage.getItem('wb_posts') || '[]');
    }

    savePost(post) {
        const posts = this.getPosts();
        // Initialize reactions if not present
        if (!post.reactions) {
            post.reactions = { like: [], love: [], haha: [] }; // Array of usernames
        }
        posts.unshift(post); // Add to top
        localStorage.setItem('wb_posts', JSON.stringify(posts));
    }

    toggleReaction(postId, type, username) {
        let posts = this.getPosts();
        const post = posts.find(p => p.id === postId);
        if (post) {
            if (!post.reactions) post.reactions = { like: [], love: [], haha: [] };

            // Check if already reacted
            const index = post.reactions[type].indexOf(username);
            if (index !== -1) {
                // Remove reaction (unlike)
                post.reactions[type].splice(index, 1);
            } else {
                // Add reaction
                post.reactions[type].push(username);
            }
            localStorage.setItem('wb_posts', JSON.stringify(posts));
            return true;
        }
        return false;
    }

    toggleCommentReaction(postId, commentId, type, username) {
        let posts = this.getPosts();
        const post = posts.find(p => p.id === postId);
        if (post && post.comments) {
            const comment = post.comments.find(c => c.id === commentId);
            if (comment) {
                if (!comment.reactions) comment.reactions = { like: [], love: [], haha: [] };

                const index = comment.reactions[type].indexOf(username);
                if (index !== -1) {
                    comment.reactions[type].splice(index, 1);
                } else {
                    comment.reactions[type].push(username);
                }
                localStorage.setItem('wb_posts', JSON.stringify(posts));
                return true;
            }
        }
        return false;
    }

    deletePost(id) {
        let posts = this.getPosts();
        posts = posts.filter(p => p.id !== id);
        localStorage.setItem('wb_posts', JSON.stringify(posts));
    }

    addComment(postId, comment) {
        const posts = this.getPosts();
        const post = posts.find(p => p.id === postId);
        if (post) {
            if (!post.comments) post.comments = [];
            // Initialize reactions for new comment
            comment.reactions = { like: [], love: [], haha: [] };
            post.comments.push(comment);
            localStorage.setItem('wb_posts', JSON.stringify(posts));
            return true;
        }
        return false;
    }

    updatePost(id, title, content) {
        let posts = this.getPosts();
        const index = posts.findIndex(p => p.id === id);
        if (index !== -1) {
            posts[index].title = title;
            posts[index].content = content;
            localStorage.setItem('wb_posts', JSON.stringify(posts));
            return true;
        }
        return false;
    }

    deleteComment(postId, commentId) {
        let posts = this.getPosts();
        const post = posts.find(p => p.id === postId);
        if (post && post.comments) {
            post.comments = post.comments.filter(c => c.id !== commentId);
            localStorage.setItem('wb_posts', JSON.stringify(posts));
            return true;
        }
        return false;
    }

    updateComment(postId, commentId, newText) {
        let posts = this.getPosts();
        const post = posts.find(p => p.id === postId);
        if (post && post.comments) {
            const comment = post.comments.find(c => c.id === commentId);
            if (comment) {
                comment.text = newText;
                localStorage.setItem('wb_posts', JSON.stringify(posts));
                return true;
            }
        }
        return false;
    }

    deleteUser(id) {
        // Try deleting from Users first
        let users = this.getUsers();
        let initialLen = users.length;
        users = users.filter(u => u.id !== id);
        if (users.length !== initialLen) {
            localStorage.setItem('wb_users', JSON.stringify(users));
            return true;
        }

        // Try deleting from Admins
        let admins = this.getAdmins();
        const adminToDelete = admins.find(u => u.id === id);
        if (adminToDelete) {
            if (admins.length <= 1) {
                alert('ไม่สามารถลบผู้ดูแลระบบคนสุดท้ายได้');
                return false;
            }
            admins = admins.filter(u => u.id !== id);
            localStorage.setItem('wb_admins', JSON.stringify(admins));
            return true;
        }
        return false;
    }

    promoteUser(id) {
        let users = this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            const user = users[index];
            user.role = 'admin'; // Change role

            // Add to Admins
            const admins = this.getAdmins();
            admins.push(user);
            localStorage.setItem('wb_admins', JSON.stringify(admins));

            // Remove from Users
            users.splice(index, 1);
            localStorage.setItem('wb_users', JSON.stringify(users));
            return true;
        }
        return false;
    }

    demoteUser(id) {
        let admins = this.getAdmins();
        // Prevent demoting the last admin
        if (admins.length <= 1) {
            alert('ไม่สามารถลดขั้นผู้ดูแลระบบคนสุดท้ายได้');
            return false;
        }

        const index = admins.findIndex(u => u.id === id);
        if (index !== -1) {
            const admin = admins[index];
            admin.role = 'user'; // Change role

            // Add to Users
            const users = this.getUsers();
            users.push(admin);
            localStorage.setItem('wb_users', JSON.stringify(users));

            // Remove from Admins
            admins.splice(index, 1);
            localStorage.setItem('wb_admins', JSON.stringify(admins));
            return true;
        }
        return false;
    }

    // Admin only: clear all data (for debugging or reset)
    clearAll() {
        localStorage.clear();
        this.init();
    }
}

// --- Authentication Logic ---
class Auth {
    constructor(db) {
        this.db = db;
        this.currentUser = JSON.parse(localStorage.getItem('wb_session') || 'null');
    }

    login(username, password) {
        // Check Admins first
        const admins = this.db.getAdmins();
        let user = admins.find(u => u.username === username && u.password === password);

        // If not found, check Users
        if (!user) {
            const users = this.db.getUsers();
            user = users.find(u => u.username === username && u.password === password);
        }

        if (user) {
            this.currentUser = user;
            localStorage.setItem('wb_session', JSON.stringify(user));
            return true;
        }
        return false;
    }

    register(username, password) {
        const users = this.db.getUsers();
        const admins = this.db.getAdmins();

        if (users.find(u => u.username === username) || admins.find(u => u.username === username)) {
            return { success: false, message: 'Username already exists' };
        }

        const newUser = {
            id: 'user_' + Date.now(),
            username,
            password,
            role: 'user'
        };

        this.db.saveUser(newUser);
        return { success: true };
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('wb_session');
        window.location.href = 'index.html';
    }

    isAdmin() {
        return this.currentUser && this.currentUser.role === 'admin';
    }

    changePassword(oldPass, newPass) {
        if (!this.currentUser) return { success: false, message: 'กรุณาเข้าสู่ระบบ' };

        if (this.currentUser.password !== oldPass) {
            return { success: false, message: 'รหัสผ่านเดิมไม่ถูกต้อง' };
        }

        if (this.currentUser.role === 'admin') {
            const admins = this.db.getAdmins();
            const index = admins.findIndex(u => u.id === this.currentUser.id);
            if (index !== -1) {
                admins[index].password = newPass;
                localStorage.setItem('wb_admins', JSON.stringify(admins));
            }
        } else {
            const users = this.db.getUsers();
            const index = users.findIndex(u => u.id === this.currentUser.id);
            if (index !== -1) {
                users[index].password = newPass;
                localStorage.setItem('wb_users', JSON.stringify(users));
            }
        }

        this.currentUser.password = newPass;
        localStorage.setItem('wb_session', JSON.stringify(this.currentUser));
        return { success: true };
    }

    resetPassword(username, newPass) {
        // Try to find in Users
        let users = this.db.getUsers();
        let userIndex = users.findIndex(u => u.username === username);

        if (userIndex !== -1) {
            users[userIndex].password = newPass;
            localStorage.setItem('wb_users', JSON.stringify(users));
            return { success: true };
        }

        // Try to find in Admins
        let admins = this.db.getAdmins();
        let adminIndex = admins.findIndex(u => u.username === username);

        if (adminIndex !== -1) {
            admins[adminIndex].password = newPass;
            localStorage.setItem('wb_admins', JSON.stringify(admins));
            return { success: true };
        }

        return { success: false, message: 'ไม่พบชื่อผู้ใช้งานนี้' };
    }
}

const translations = {
    th: {
        app_name: 'พูดคุยในวิทยาลัย',
        login_link: 'เข้าสู่ระบบ / สมัครสมาชิก',
        welcome: 'สวัสดี',
        admin_panel: 'Admin Panel',
        settings: 'ตั้งค่า',
        logout: 'ออกจากระบบ',
        search_placeholder: 'ค้นหากระทู้ หรือ #แฮชแท็ก...',
        filter_all: 'ทั้งหมด',
        filter_general: 'ทั่วไป',
        filter_question: 'คำถาม',
        filter_news: 'ข่าวสาร',
        filter_review: 'รีวิว',
        create_header: 'สร้างกระทู้ใหม่',
        cat_general: 'หมวดหมู่: ทั่วไป',
        cat_question: 'หมวดหมู่: คำถาม',
        cat_news: 'หมวดหมู่: ข่าวสาร',
        cat_review: 'หมวดหมู่: รีวิว',
        post_title_placeholder: 'หัวข้อกระทู้...',
        post_content_placeholder: 'เนื้อหา...',
        post_image_label: 'แนบรูปภาพ (ถ้ามี)',
        post_btn: 'โพสต์',
        settings_header: 'ตั้งค่า',
        display_header: 'การแสดงผล',
        dark_mode: 'โหมดมืด (Dark Mode)',
        security_header: 'ความปลอดภัย',
        old_pass: 'รหัสผ่านเดิม',
        new_pass: 'รหัสผ่านใหม่',
        change_pass_btn: 'ยืนยันการเปลี่ยนรหัสผ่าน',
        close_btn: 'ปิดหน้าต่าง',
        edit_header: 'แก้ไขกระทู้',
        save_edit_btn: 'บันทึกการแก้ไข',
        cancel_btn: 'ยกเลิก',
        comment_placeholder: 'เขียนความคิดเห็น...',
        send_btn: 'ส่ง',
        edit_btn: 'แก้ไข',
        delete_btn: 'ลบ',
        confirm_delete_post: 'ต้องการลบกระทู้นี้ใช่หรือไม่?',
        confirm_delete_comment: 'ต้องการลบความคิดเห็นนี้ใช่หรือไม่?',
        lang_header: 'ภาษา (Language)',
        no_posts: 'ไม่พบกระทู้',
        no_comments: 'ยังไม่มีความคิดเห็น',
        alert_fill_data: 'กรุณากรอกข้อมูลให้ครบถ้วน',
        alert_success: 'สำเร็จ!',
        alert_error: 'เกิดข้อผิดพลาด',
        alert_login_needed: 'กรุณาเข้าสู่ระบบเพื่อแสดงความรู้สึก'
    },
    en: {
        app_name: 'Talk within College',
        login_link: 'Login / Register',
        welcome: 'Hello',
        admin_panel: 'Admin Panel',
        settings: 'Settings',
        logout: 'Logout',
        search_placeholder: 'Search posts or #tags...',
        filter_all: 'All',
        filter_general: 'General',
        filter_question: 'Question',
        filter_news: 'News',
        filter_review: 'Review',
        create_header: 'Create New Post',
        cat_general: 'Category: General',
        cat_question: 'Category: Question',
        cat_news: 'Category: News',
        cat_review: 'Category: Review',
        post_title_placeholder: 'Post Title...',
        post_content_placeholder: 'Content...',
        post_image_label: 'Attach Image (Optional)',
        post_btn: 'Post',
        settings_header: 'Settings',
        display_header: 'Display',
        dark_mode: 'Dark Mode',
        security_header: 'Security',
        old_pass: 'Old Password',
        new_pass: 'New Password',
        change_pass_btn: 'Confirm Password Change',
        close_btn: 'Close',
        edit_header: 'Edit Post',
        save_edit_btn: 'Save Changes',
        cancel_btn: 'Cancel',
        comment_placeholder: 'Write a comment...',
        send_btn: 'Send',
        edit_btn: 'Edit',
        delete_btn: 'Delete',
        confirm_delete_post: 'Are you sure you want to delete this post?',
        confirm_delete_comment: 'Are you sure you want to delete this comment?',
        lang_header: 'Language',
        no_posts: 'No posts found',
        no_comments: 'No comments yet',
        alert_fill_data: 'Please fill in all fields',
        alert_success: 'Success!',
        alert_error: 'An error occurred',
        alert_login_needed: 'Please login to react'
    }
};

class I18n {
    constructor() {
        this.lang = localStorage.getItem('wb_lang') || 'th';
    }

    setLanguage(lang) {
        this.lang = lang;
        localStorage.setItem('wb_lang', lang);
        location.reload(); // Simple reload to apply changes
    }

    t(key) {
        return translations[this.lang][key] || key;
    }
}

// Global instances
const db = new DB();
const auth = new Auth(db);
const i18n = new I18n();

// Helper to format date
const formatDate = (isoString) => {
    return new Date(isoString).toLocaleString('th-TH');
};
