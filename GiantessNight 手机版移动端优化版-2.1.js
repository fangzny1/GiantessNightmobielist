// ==UserScript==
// @name         GiantessNight 手机版增强-2.0-移动端优化版
// @namespace    http://tampermonkey.net/
// @version      2.1
// @description  针对移动端优化的GiantessNight增强脚本，支持多种跨域请求方案
// @author       fangzny@claude4sonnet
// @match        https://www.giantessnight.com/*/home.php?*
// @match        https://giantessnight.com/*/home.php?*
// @grant        GM_xmlhttpRequest
// @grant        GM_addStyle
// @grant        unsafeWindow
// @connect      giantessnight.com
// @connect      www.giantessnight.com
// ==/UserScript==

(function () {
    'use strict';

    // 添加样式
    GM_addStyle(`
        /* 主题列表容器样式 */
        .enhanced-thread-list {
            background: #fff !important;
            margin: 10px !important;
            border-radius: 8px !important;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important;
            overflow: hidden !important;
        }

        .enhanced-thread-list .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
            color: white !important;
            padding: 12px 16px !important;
            font-weight: bold !important;
            font-size: 16px !important;
        }

        .enhanced-thread-list .thread-item {
            border-bottom: 1px solid #f0f0f0 !important;
            padding: 12px 16px !important;
            transition: background-color 0.2s !important;
        }

        .enhanced-thread-list .thread-item:last-child {
            border-bottom: none !important;
        }

        .enhanced-thread-list .thread-item:hover {
            background-color: #f8f9fa !important;
        }

        .enhanced-thread-list .thread-title {
            color: #333 !important;
            text-decoration: none !important;
            font-size: 14px !important;
            line-height: 1.4 !important;
            display: block !important;
            margin-bottom: 8px !important;
        }

        .enhanced-thread-list .thread-title:hover {
            color: #667eea !important;
        }

        .enhanced-thread-list .thread-meta {
            display: flex !important;
            justify-content: space-between !important;
            align-items: center !important;
            font-size: 12px !important;
            color: #666 !important;
        }

        .enhanced-thread-list .thread-stats {
            display: flex !important;
            gap: 12px !important;
        }

        .enhanced-thread-list .thread-replies,
        .enhanced-thread-list .thread-views {
            background: #f0f0f0 !important;
            padding: 2px 6px !important;
            border-radius: 10px !important;
            font-size: 11px !important;
        }

        /* 分页控制 */
        .enhanced-pagination {
            text-align: center !important;
            padding: 15px !important;
            background: #f8f9fa !important;
            border-top: 1px solid #e9ecef !important;
        }

        .enhanced-pagination button {
            background: #667eea !important;
            color: white !important;
            border: none !important;
            padding: 8px 16px !important;
            margin: 0 5px !important;
            border-radius: 20px !important;
            font-size: 14px !important;
            cursor: pointer !important;
            transition: background-color 0.2s !important;
        }

        .enhanced-pagination button:hover {
            background: #5a6fd8 !important;
        }

        .enhanced-pagination button:disabled {
            background: #ccc !important;
            cursor: not-allowed !important;
        }

        /* 移动设备优化 */
        @media (max-width: 768px) {
            .enhanced-thread-list {
                margin: 5px !important;
                border-radius: 6px !important;
            }

            .enhanced-thread-list .thread-item {
                padding: 10px 12px !important;
            }

            .enhanced-thread-list .thread-title {
                font-size: 13px !important;
                line-height: 1.3 !important;
            }

            .enhanced-thread-list .thread-meta {
                font-size: 11px !important;
            }
        }

        /* 加载状态 */
        .loading {
            text-align: center !important;
            padding: 20px !important;
            color: #666 !important;
            background: #f8f9fa !important;
            border-radius: 8px !important;
            margin: 10px !important;
        }

        .loading-spinner {
            display: inline-block !important;
            width: 20px !important;
            height: 20px !important;
            border: 2px solid #f3f3f3 !important;
            border-top: 2px solid #667eea !important;
            border-radius: 50% !important;
            animation: spin 1s linear infinite !important;
            margin-left: 8px !important;
        }

        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }

        /* 错误状态 */
        .error {
            text-align: center !important;
            padding: 20px !important;
            color: #d32f2f !important;
            background: #ffebee !important;
            border-radius: 8px !important;
            margin: 10px !important;
        }

        /* 方法选择器样式 */
        .method-selector {
            background: #f8f9fa !important;
            padding: 10px !important;
            margin: 10px !important;
            border-radius: 6px !important;
            border: 1px solid #e9ecef !important;
        }

        .method-selector select {
            width: 100% !important;
            padding: 8px !important;
            border: 1px solid #ddd !important;
            border-radius: 4px !important;
            font-size: 14px !important;
        }

        .method-info {
            margin-top: 8px !important;
            font-size: 12px !important;
            color: #666 !important;
        }

        /* 方法切换提示 */
        .method-switch-tip {
            background: #e3f2fd !important;
            border: 1px solid #2196f3 !important;
            border-radius: 4px !important;
            padding: 8px 12px !important;
            margin: 8px 0 !important;
            font-size: 12px !important;
            color: #1976d2 !important;
        }

        .method-switch-tip.success {
            background: #e8f5e8 !important;
            border-color: #4caf50 !important;
            color: #2e7d32 !important;
        }

        .method-switch-tip.warning {
            background: #fff3e0 !important;
            border-color: #ff9800 !important;
            color: #f57c00 !important;
        }

        .method-switch-tip.error {
            background: #ffebee !important;
            border-color: #f44336 !important;
            color: #d32f2f !important;
        }
    `);

    // 获取当前用户ID
    function getCurrentUserId() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('uid');
    }

    // 检测是否为移动版页面
    function isMobilePage() {
        return document.querySelector('.threadlist') !== null ||
            document.querySelector('body.bg') !== null ||
            window.location.href.includes('mobile=2') ||
            /Mobile|Android|iPhone|iPad/i.test(navigator.userAgent);
    }

    // 检测当前环境和可用的请求方法
    function detectAvailableMethods() {
        const methods = [];

        // 检测GM_xmlhttpRequest是否可用
        if (typeof GM_xmlhttpRequest !== 'undefined') {
            methods.push({
                name: 'GM_xmlhttpRequest',
                description: '油猴内置跨域请求（推荐）',
                available: true
            });
        }

        // 检测fetch API是否可用
        if (typeof fetch !== 'undefined') {
            methods.push({
                name: 'fetch',
                description: '现代浏览器Fetch API（可能受CORS限制）',
                available: true
            });
        }

        // iframe代理方法（总是可用）
        methods.push({
            name: 'iframe',
            description: 'iframe代理方法（兼容性好）',
            available: true
        });

        // 同域请求方法（总是可用）
        methods.push({
            name: 'sameorigin',
            description: '同域请求（仅限当前域名）',
            available: true
        });

        return methods;
    }

    // 方法1: GM_xmlhttpRequest（原有方法）
    function fetchUserThreadsGM(uid, page = 1) {
        return new Promise((resolve, reject) => {
            // 使用桌面版URL并添加perpage参数获取更多数据
            let url = `https://www.giantessnight.com/gnforum2012/home.php?mod=space&uid=${uid}&do=thread&view=me&from=space&type=thread&perpage=30`;
            if (page > 1) {
                url += `&page=${page}`;
            }

            console.log(`[GM方法] 正在请求用户主题列表第${page}页（每页30个）`);
            console.log('请求URL:', url);

            GM_xmlhttpRequest({
                method: 'GET',
                url: url,
                headers: {
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                },
                onload: function (response) {
                    console.log('[GM方法] 请求完成，状态码:', response.status);
                    if (response.status === 200) {
                        resolve(response.responseText);
                    } else {
                        reject(new Error(`请求失败，状态码: ${response.status}`));
                    }
                },
                onerror: function (error) {
                    console.error('[GM方法] 网络请求错误:', error);
                    reject(new Error('网络错误'));
                },
                ontimeout: function () {
                    console.error('[GM方法] 请求超时');
                    reject(new Error('请求超时'));
                },
                timeout: 15000
            });
        });
    }

    // 方法2: Fetch API（可能受CORS限制）
    function fetchUserThreadsFetch(uid, page = 1) {
        return new Promise((resolve, reject) => {
            // 尝试使用桌面版URL获取更多数据
            let url = `https://www.giantessnight.com/gnforum2012/home.php?mod=space&uid=${uid}&do=thread&view=me&from=space&type=thread&perpage=25`;
            if (page > 1) {
                url += `&page=${page}`;
            }

            console.log(`[Fetch方法] 正在请求用户主题列表第${page}页（每页25个）`);
            console.log('请求URL:', url);

            fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
                    'Cache-Control': 'no-cache',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                },
                mode: 'cors',
                credentials: 'include'
            })
                .then(response => {
                    console.log('[Fetch方法] 请求完成，状态码:', response.status);
                    if (response.ok) {
                        return response.text();
                    } else {
                        throw new Error(`请求失败，状态码: ${response.status}`);
                    }
                })
                .then(html => {
                    resolve(html);
                })
                .catch(error => {
                    console.error('[Fetch方法] 请求失败:', error);
                    reject(error);
                });
        });
    }

    // 方法3: iframe代理方法
    function fetchUserThreadsIframe(uid, page = 1) {
        return new Promise((resolve, reject) => {
            // 尝试使用桌面版URL获取更多数据
            let url = `https://www.giantessnight.com/gnforum2012/home.php?mod=space&uid=${uid}&do=thread&view=me&from=space&type=thread&perpage=20`;
            if (page > 1) {
                url += `&page=${page}`;
            }

            console.log(`[iframe方法] 正在请求用户主题列表第${page}页（每页20个）`);
            console.log('请求URL:', url);

            // 创建隐藏的iframe
            const iframe = document.createElement('iframe');
            iframe.style.display = 'none';
            iframe.style.width = '0';
            iframe.style.height = '0';
            iframe.style.position = 'absolute';
            iframe.style.left = '-9999px';

            const timeoutId = setTimeout(() => {
                if (iframe.parentNode) {
                    document.body.removeChild(iframe);
                }
                reject(new Error('iframe请求超时'));
            }, 20000);

            iframe.onload = function () {
                try {
                    clearTimeout(timeoutId);
                    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                    const html = iframeDoc.documentElement.outerHTML;
                    if (iframe.parentNode) {
                        document.body.removeChild(iframe);
                    }
                    console.log('[iframe方法] 请求完成');
                    resolve(html);
                } catch (error) {
                    if (iframe.parentNode) {
                        document.body.removeChild(iframe);
                    }
                    console.error('[iframe方法] 访问iframe内容失败:', error);
                    reject(new Error('iframe跨域访问被阻止'));
                }
            };

            iframe.onerror = function () {
                clearTimeout(timeoutId);
                if (iframe.parentNode) {
                    document.body.removeChild(iframe);
                }
                console.error('[iframe方法] iframe加载失败');
                reject(new Error('iframe加载失败'));
            };

            document.body.appendChild(iframe);
            iframe.src = url;
        });
    }

    // 方法4: 同域请求（仅当在同一域名下时可用）
    function fetchUserThreadsSameOrigin(uid, page = 1) {
        return new Promise((resolve, reject) => {
            // 检查是否在同一域名下
            if (!window.location.href.includes('giantessnight.com')) {
                reject(new Error('不在同一域名下，无法使用同域请求'));
                return;
            }

            // 使用手机版URL获取数据，手机版每页固定20个
            let url = `/gnforum2012/home.php?mod=space&uid=${uid}&do=thread&view=me&from=space&mobile=2`;
            if (page > 1) {
                url += `&page=${page}`;
            }

            console.log(`[同域方法] 正在请求用户主题列表第${page}页（每页20个）`);
            console.log('请求URL:', url);

            fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
                    'Cache-Control': 'no-cache',
                    'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1'
                },
                credentials: 'include'
            })
                .then(response => {
                    console.log('[同域方法] 请求完成，状态码:', response.status);
                    if (response.ok) {
                        return response.text();
                    } else {
                        throw new Error(`请求失败，状态码: ${response.status}`);
                    }
                })
                .then(html => {
                    console.log(`[同域方法] 成功获取第${page}页数据，开始解析...`);
                    resolve(html);
                })
                .catch(error => {
                    console.error('[同域方法] 请求失败:', error);
                    reject(error);
                });
        });
    }

    // 智能选择请求方法
    function fetchUserThreads(uid, page = 1, preferredMethod = 'auto') {
        const methods = {
            'GM_xmlhttpRequest': fetchUserThreadsGM,
            'fetch': fetchUserThreadsFetch,
            'iframe': fetchUserThreadsIframe,
            'sameorigin': fetchUserThreadsSameOrigin
        };

        if (preferredMethod !== 'auto' && methods[preferredMethod]) {
            return methods[preferredMethod](uid, page);
        }

        // 自动选择最佳方法
        const availableMethods = detectAvailableMethods();

        // 优先级：sameorigin > GM_xmlhttpRequest > fetch > iframe（同域请求最稳定）
        const priority = ['sameorigin', 'GM_xmlhttpRequest', 'fetch', 'iframe'];

        for (const methodName of priority) {
            const method = availableMethods.find(m => m.name === methodName && m.available);
            if (method && methods[methodName]) {
                console.log(`[智能选择] 使用方法: ${methodName}`);
                return methods[methodName](uid, page);
            }
        }

        return Promise.reject(new Error('没有可用的请求方法'));
    }

    // 解析主题列表HTML（支持桌面版和移动版）
    function parseThreads(html) {
        console.log('开始解析HTML内容...');
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const threads = [];

        // 首先尝试移动版结构
        const mobileThreadList = doc.querySelector('.threadlist ul');
        if (mobileThreadList) {
            console.log('检测到移动版结构，使用移动版解析');
            return parseMobileStructure(mobileThreadList, doc);
        }

        // 尝试桌面版结构
        const desktopThreadList = doc.querySelector('#threadlisttableid tbody');
        if (desktopThreadList) {
            console.log('检测到桌面版结构，使用桌面版解析');
            return parseDesktopStructure(desktopThreadList, doc);
        }

        // 尝试其他可能的结构
        const alternativeList = doc.querySelector('.threadlist, .tl, .thread_list');
        if (alternativeList) {
            console.log('检测到其他结构，尝试通用解析');
            return parseGenericStructure(alternativeList, doc);
        }

        console.log('未找到任何已知的主题列表结构');
        return threads;
    }

    // 通过链接获取真实标题的异步函数
    async function fetchRealTitle(url) {
        try {
            console.log(`尝试获取真实标题: ${url}`);
            
            // 使用GM_xmlhttpRequest获取页面内容
            return new Promise((resolve, reject) => {
                if (typeof GM_xmlhttpRequest !== 'undefined') {
                    GM_xmlhttpRequest({
                        method: 'GET',
                        url: url,
                        timeout: 5000, // 5秒超时
                        onload: function(response) {
                            try {
                                const parser = new DOMParser();
                                const doc = parser.parseFromString(response.responseText, 'text/html');
                                
                                // 尝试多种方式获取标题
                                let title = '';
                                
                                // 方法1: 从页面title标签获取
                                const titleElement = doc.querySelector('title');
                                if (titleElement) {
                                    title = titleElement.textContent.trim();
                                    // 移除网站名称后缀
                                    title = title.replace(/\s*-\s*GiantessNight.*$/i, '');
                                    title = title.replace(/\s*-\s*手機版.*$/i, '');
                                    title = title.replace(/\s*-\s*Powered by.*$/i, '');
                                }
                                
                                // 方法2: 从h1标签获取
                                if (!title || title.length < 3) {
                                    const h1Element = doc.querySelector('h1, .thread-title, .subject');
                                    if (h1Element) {
                                        title = h1Element.textContent.trim();
                                    }
                                }
                                
                                // 方法3: 从meta description获取
                                if (!title || title.length < 3) {
                                    const metaDesc = doc.querySelector('meta[name="description"]');
                                    if (metaDesc) {
                                        title = metaDesc.getAttribute('content').trim();
                                    }
                                }
                                
                                if (title && title.length > 2) {
                                    console.log(`成功获取真实标题: "${title}"`);
                                    resolve(title);
                                } else {
                                    console.log('未能获取到有效标题');
                                    reject(new Error('未能获取到有效标题'));
                                }
                            } catch (error) {
                                console.log(`解析页面时出错: ${error.message}`);
                                reject(error);
                            }
                        },
                        onerror: function(error) {
                            console.log(`请求失败: ${error}`);
                            reject(new Error('请求失败'));
                        },
                        ontimeout: function() {
                            console.log('请求超时');
                            reject(new Error('请求超时'));
                        }
                    });
                } else {
                    // 如果GM_xmlhttpRequest不可用，使用fetch作为备选
                    fetch(url, { 
                        method: 'GET',
                        mode: 'cors',
                        credentials: 'include'
                    })
                    .then(response => response.text())
                    .then(html => {
                        const parser = new DOMParser();
                        const doc = parser.parseFromString(html, 'text/html');
                        const titleElement = doc.querySelector('title');
                        if (titleElement) {
                            let title = titleElement.textContent.trim();
                            title = title.replace(/\s*-\s*GiantessNight.*$/i, '');
                            title = title.replace(/\s*-\s*手機版.*$/i, '');
                            title = title.replace(/\s*-\s*Powered by.*$/i, '');
                            if (title && title.length > 2) {
                                resolve(title);
                            } else {
                                reject(new Error('未能获取到有效标题'));
                            }
                        } else {
                            reject(new Error('未找到标题元素'));
                        }
                    })
                    .catch(error => {
                        console.log(`Fetch请求失败: ${error.message}`);
                        reject(error);
                    });
                }
            });
        } catch (error) {
            console.log(`获取真实标题时出错: ${error.message}`);
            throw error;
        }
    }

    // 解析移动版结构
    function parseMobileStructure(threadList, doc) {
        const threads = [];
        const threadItems = threadList.querySelectorAll('li');
        console.log(`移动版：找到 ${threadItems.length} 个主题项`);

        threadItems.forEach((item, index) => {
            const titleLink = item.querySelector('a[href*="viewthread"]');
            if (!titleLink) return;

            const title = titleLink.textContent.trim();
            
            // 过滤掉明显不是主题标题的链接
            // 1. 过滤空标题
            if (!title || title.length === 0) {
                console.log('移动版跳过空标题');
                return;
            }
            
            // 2. 过滤包含特定关键词的链接（分页相关）
            const skipKeywords = ['上一页', '下一页', 'prev', 'next', '首页', '末页', '...'];
            if (skipKeywords.some(keyword => title.includes(keyword))) {
                console.log(`移动版跳过分页链接: "${title}"`);
                return;
            }
            
            // 3. 如果标题是纯数字且长度小于等于3，尝试通过链接获取真实标题
             let finalTitle = title;
             if (/^\d{1,3}$/.test(title)) {
                 console.log(`移动版检测到数字标题: "${title}"，将异步获取真实标题`);
                 // 对于数字标题，我们先添加到列表中，然后异步获取真实标题
                 finalTitle = `[加载中...] ${title}`;
                 
                 // 异步获取真实标题
                 fetchRealTitle(titleLink.href).then(realTitle => {
                     // 更新已显示的标题
                     const threadItems = document.querySelectorAll('.thread-item');
                     threadItems.forEach(item => {
                         const link = item.querySelector('.thread-title');
                         if (link && link.href === titleLink.href && link.textContent.includes(`[加载中...] ${title}`)) {
                             link.textContent = realTitle;
                             console.log(`移动版成功更新标题: "${title}" -> "${realTitle}"`);
                         }
                     });
                 }).catch(error => {
                     console.log(`移动版获取真实标题失败: ${error.message}`);
                     // 如果获取失败，显示原始数字标题
                     const threadItems = document.querySelectorAll('.thread-item');
                     threadItems.forEach(item => {
                         const link = item.querySelector('.thread-title');
                         if (link && link.href === titleLink.href && link.textContent.includes(`[加载中...] ${title}`)) {
                             link.textContent = `[数字标题] ${title}`;
                         }
                     });
                 });
             }

            const numSpan = item.querySelector('span.num');
            const replies = numSpan ? numSpan.textContent.trim() : '0';
            const hasImage = item.querySelector('span.icon_tu') !== null;

            let fullUrl = titleLink.href;
            if (fullUrl.startsWith('forum.php')) {
                fullUrl = 'https://www.giantessnight.com/gnforum2012/' + fullUrl;
            }

            threads.push({
                title: finalTitle,
                url: fullUrl,
                replies: replies,
                views: '0',
                hasImage: hasImage,
                forum: '我的主题'
            });
        });

        return threads;
    }

    // 解析桌面版结构
    function parseDesktopStructure(threadList, doc) {
        const threads = [];
        const threadRows = threadList.querySelectorAll('tr');
        console.log(`桌面版：找到 ${threadRows.length} 个主题行`);

        threadRows.forEach((row, index) => {
            // 跳过表头
            if (row.querySelector('th')) return;

            const titleCell = row.querySelector('th.new, th.common, .subject, .title');
            if (!titleCell) return;

            const titleLink = titleCell.querySelector('a[href*="viewthread"]');
            if (!titleLink) return;

            const title = titleLink.textContent.trim();
            
            // 过滤掉明显不是主题标题的链接
            // 1. 过滤空标题
            if (!title || title.length === 0) {
                console.log('桌面版跳过空标题');
                return;
            }
            
            // 2. 过滤包含特定关键词的链接（分页相关）
            const skipKeywords = ['上一页', '下一页', 'prev', 'next', '首页', '末页', '...'];
            if (skipKeywords.some(keyword => title.includes(keyword))) {
                console.log(`桌面版跳过分页链接: "${title}"`);
                return;
            }
            
            // 3. 如果标题是纯数字且长度小于等于3，尝试通过链接获取真实标题
             let finalTitle = title;
             if (/^\d{1,3}$/.test(title)) {
                 console.log(`桌面版检测到数字标题: "${title}"，将异步获取真实标题`);
                 // 对于数字标题，我们先添加到列表中，然后异步获取真实标题
                 finalTitle = `[加载中...] ${title}`;
                 
                 // 异步获取真实标题
                 fetchRealTitle(titleLink.href).then(realTitle => {
                     // 更新已显示的标题
                     const threadItems = document.querySelectorAll('.thread-item');
                     threadItems.forEach(item => {
                         const link = item.querySelector('.thread-title');
                         if (link && link.href === titleLink.href && link.textContent.includes(`[加载中...] ${title}`)) {
                             link.textContent = realTitle;
                             console.log(`桌面版成功更新标题: "${title}" -> "${realTitle}"`);
                         }
                     });
                 }).catch(error => {
                     console.log(`桌面版获取真实标题失败: ${error.message}`);
                     // 如果获取失败，显示原始数字标题
                     const threadItems = document.querySelectorAll('.thread-item');
                     threadItems.forEach(item => {
                         const link = item.querySelector('.thread-title');
                         if (link && link.href === titleLink.href && link.textContent.includes(`[加载中...] ${title}`)) {
                             link.textContent = `[数字标题] ${title}`;
                         }
                     });
                 });
             }

            // 查找回复数和查看数
            const statsCell = row.querySelector('td.num');
            let replies = '0', views = '0';
            if (statsCell) {
                const statsText = statsCell.textContent.trim();
                const statsMatch = statsText.match(/(\d+)\/(\d+)/);
                if (statsMatch) {
                    replies = statsMatch[1];
                    views = statsMatch[2];
                }
            }

            // 检查是否有图片
            const hasImage = titleCell.querySelector('img[src*="attach"], .attach') !== null;

            // 查找版块信息
            const forumCell = row.querySelector('td.forum, .by');
            const forum = forumCell ? forumCell.textContent.trim() : '未知版块';

            threads.push({
                title: finalTitle,
                url: titleLink.href,
                replies: replies,
                views: views,
                hasImage: hasImage,
                forum: forum
            });
        });

        return threads;
    }

    // 通用解析结构
    function parseGenericStructure(container, doc) {
        const threads = [];
        const links = container.querySelectorAll('a[href*="viewthread"]');
        console.log(`通用解析：找到 ${links.length} 个主题链接`);

        links.forEach((link, index) => {
            const title = link.textContent.trim();
            
            // 过滤掉明显不是主题标题的链接
            // 1. 过滤空标题
            if (!title || title.length === 0) {
                console.log('跳过空标题');
                return;
            }
            
            // 2. 过滤包含特定关键词的链接（分页相关）
            const skipKeywords = ['上一页', '下一页', 'prev', 'next', '首页', '末页', '...'];
            if (skipKeywords.some(keyword => title.includes(keyword))) {
                console.log(`跳过分页链接: "${title}"`);
                return;
            }
            
            // 3. 如果标题是纯数字且长度小于等于3，尝试通过链接获取真实标题
             let finalTitle = title;
             if (/^\d{1,3}$/.test(title)) {
                 console.log(`通用解析检测到数字标题: "${title}"，将异步获取真实标题`);
                 // 对于数字标题，我们先添加到列表中，然后异步获取真实标题
                 finalTitle = `[加载中...] ${title}`;
                 
                 // 异步获取真实标题
                 fetchRealTitle(link.href).then(realTitle => {
                     // 更新已显示的标题
                     const threadItems = document.querySelectorAll('.thread-item');
                     threadItems.forEach(item => {
                         const linkElement = item.querySelector('.thread-title');
                         if (linkElement && linkElement.href === link.href && linkElement.textContent.includes(`[加载中...] ${title}`)) {
                             linkElement.textContent = realTitle;
                             console.log(`通用解析成功更新标题: "${title}" -> "${realTitle}"`);
                         }
                     });
                 }).catch(error => {
                     console.log(`通用解析获取真实标题失败: ${error.message}`);
                     // 如果获取失败，显示原始数字标题
                     const threadItems = document.querySelectorAll('.thread-item');
                     threadItems.forEach(item => {
                         const linkElement = item.querySelector('.thread-title');
                         if (linkElement && linkElement.href === link.href && linkElement.textContent.includes(`[加载中...] ${title}`)) {
                             linkElement.textContent = `[数字标题] ${title}`;
                         }
                     });
                 });
             }
            
            threads.push({
                title: finalTitle,
                url: link.href,
                replies: '0',
                views: '0',
                hasImage: false,
                forum: '未知版块'
            });
        });

        return threads;
    }

    // 全局变量存储当前页面和总页数
    let currentPage = 1;
    let hasNextPage = false;
    let currentUid = null;
    let threadContainer = null;
    let currentMethod = 'auto';

    // 创建增强的主题列表HTML
    function createEnhancedThreadListHTML(threads, pageInfo = {}) {
        if (threads.length === 0) {
            return '<div class="error">暂无主题数据</div>';
        }

        const { page = 1, hasNext = false, method = 'auto' } = pageInfo;

        // 根据不同方法动态计算每页数量
        let perPageCount = 20; // 默认值
        if (method === 'sameorigin') {
            perPageCount = 20; // 同域请求每页20个（手机版固定）
        } else if (method === 'GM_xmlhttpRequest') {
            perPageCount = 30; // GM请求每页30个（桌面版）
        } else if (method === 'fetch') {
            perPageCount = 25; // Fetch请求每页25个（桌面版）
        } else if (method === 'iframe') {
            perPageCount = 20; // iframe请求每页20个（桌面版）
        }

        let html = `
            <div class="enhanced-thread-list">
                <div class="header">
                    📝 用户主题列表 (第${page}页，${threads.length}个主题)
                    <br><small>当前方法: ${method === 'auto' ? '智能选择' : method}</small>
                </div>
        `;

        threads.forEach((thread, index) => {
            const imageIcon = thread.hasImage ? '🖼️ ' : '';
            const globalIndex = (page - 1) * perPageCount + index + 1;
            html += `
                <div class="thread-item">
                    <a href="${thread.url}" class="thread-title" target="_blank">
                        ${imageIcon}${thread.title}
                    </a>
                    <div class="thread-meta">
                        <div class="thread-info">
                            <span>第${globalIndex}个主题</span>
                            ${thread.forum !== '我的主题' && thread.forum !== '未知版块' ? `<span> · ${thread.forum}</span>` : ''}
                        </div>
                        <div class="thread-stats">
                            <span class="thread-replies">💬 ${thread.replies}</span>
                            ${thread.views !== '0' ? `<span class="thread-views">👁️ ${thread.views}</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
        });

        // 添加分页控制
        if (page > 1 || hasNext) {
            html += `
                <div class="enhanced-pagination">
                    <button id="prevPage" ${page <= 1 ? 'disabled' : ''}>⬅️ 上一页</button>
                    <span>第 ${page} 页 (${threads.length}/${perPageCount})</span>
                    <button id="nextPage" ${!hasNext ? 'disabled' : ''}>下一页 ➡️</button>
                </div>
            `;
        }

        html += '</div>';
        return html;
    }

    // 创建方法选择器
    function createMethodSelector() {
        const availableMethods = detectAvailableMethods();

        let html = `
            <div class="method-selector">
                <label for="methodSelect">📡 请求方法选择：</label>
                <select id="methodSelect">
                    <option value="auto">自动选择（推荐）</option>
        `;

        availableMethods.forEach(method => {
            if (method.available) {
                let methodInfo = '';
                if (method.name === 'sameorigin') {
                    methodInfo = ' - 每页20个，手机版原生';
                } else if (method.name === 'GM_xmlhttpRequest') {
                    methodInfo = ' - 每页30个，稳定性好';
                } else if (method.name === 'fetch') {
                    methodInfo = ' - 每页25个，可能受限';
                } else if (method.name === 'iframe') {
                    methodInfo = ' - 每页20个，兼容性好';
                }
                html += `<option value="${method.name}">${method.description}${methodInfo}</option>`;
            }
        });

        html += `
                </select>
                <div class="method-info">
                    💡 推荐优先级：同域请求（手机版） > GM请求（桌面版） > Fetch > iframe<br>
                    📱 同域请求使用手机版接口，每页固定20个主题，但数据最稳定<br>
                    🔄 切换方法会自动重置到第1页
                </div>
                <div id="methodSwitchTip" class="method-switch-tip" style="display: none;"></div>
            </div>
        `;

        return html;
    }

    // 加载指定页面的主题
    function loadThreadPage(uid, page = 1, resetPage = false) {
        if (!threadContainer) return;

        // 如果需要重置页数，则重置为第1页
        if (resetPage) {
            page = 1;
            currentPage = 1;
        }

        // 显示加载状态
        threadContainer.innerHTML = `
            <div class="loading">
                正在加载第${page}页主题...
                <div class="loading-spinner"></div>
                <br><small>使用方法: ${currentMethod === 'auto' ? '智能选择' : currentMethod}</small>
                ${resetPage ? '<br><small>已重置到第1页</small>' : ''}
            </div>
        `;

        fetchUserThreads(uid, page, currentMethod)
            .then(html => {
                console.log(`成功获取第${page}页HTML，开始解析...`);
                const threads = parseThreads(html);
                const hasNext = checkHasNextPage(html);

                console.log(`第${page}页解析完成，找到${threads.length}个主题，生成增强HTML...`);
                threadContainer.innerHTML = createEnhancedThreadListHTML(threads, {
                    page: page,
                    hasNext: hasNext,
                    method: currentMethod
                });

                // 绑定分页按钮事件
                bindPaginationEvents(uid);

                // 更新全局状态
                currentPage = page;
                hasNextPage = hasNext;

                console.log(`第${page}页增强主题列表已成功添加到页面`);

                // 显示成功提示
                if (resetPage) {
                    const methodNames = {
                        'auto': '智能选择',
                        'sameorigin': '同域请求',
                        'GM_xmlhttpRequest': 'GM请求',
                        'fetch': 'Fetch请求',
                        'iframe': 'iframe请求'
                    };
                    const methodName = methodNames[currentMethod] || currentMethod;
                    showMethodSwitchTip(`✅ ${methodName} 加载成功，找到 ${threads.length} 个主题`, 'success');
                }
            })
            .catch(error => {
                console.error(`获取第${page}页主题列表失败:`, error);

                // 如果是切换方法后的第一次请求失败，尝试重置到第1页
                if (page > 1 && !resetPage) {
                    console.log('尝试重置到第1页重新加载...');
                    showMethodSwitchTip('⚠️ 当前页面无数据，正在重置到第1页...', 'warning');
                    loadThreadPage(uid, 1, true);
                    return;
                }

                // 显示错误提示
                const methodNames = {
                    'auto': '智能选择',
                    'sameorigin': '同域请求',
                    'GM_xmlhttpRequest': 'GM请求',
                    'fetch': 'Fetch请求',
                    'iframe': 'iframe请求'
                };
                const methodName = methodNames[currentMethod] || currentMethod;
                showMethodSwitchTip(`❌ ${methodName} 加载失败：${error.message}`, 'error');

                threadContainer.innerHTML = `
                    <div class="error">
                        ❌ 加载第${page}页主题列表失败<br>
                        <small>错误: ${error.message}</small><br>
                        <small>当前方法: ${methodName}</small><br>
                        <small>建议：尝试切换到其他请求方法</small><br>
                        <button onclick="location.reload()">🔄 刷新页面</button>
                    </div>
                `;
            });
    }

    // 检查是否有下一页
    function checkHasNextPage(html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        // 检查桌面版分页链接
        const desktopNextLink = doc.querySelector('.pg a.nxt, .pg a[href*="page="]');
        // 检查手机版分页链接
        const mobileNextLink = doc.querySelector('.pg a[href*="&page="], .pages a[href*="&page="]');
        console.log(`[分页检测] 桌面版下一页链接: ${desktopNextLink ? '存在' : '不存在'}`);
        console.log(`[分页检测] 手机版下一页链接: ${mobileNextLink ? '存在' : '不存在'}`);
        return desktopNextLink !== null || mobileNextLink !== null;
    }

    // 绑定分页按钮事件
    function bindPaginationEvents(uid) {
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentPage > 1) {
                    loadThreadPage(uid, currentPage - 1);
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (hasNextPage) {
                    loadThreadPage(uid, currentPage + 1);
                }
            });
        }
    }

    // 显示方法切换提示
    function showMethodSwitchTip(message, type = 'info') {
        const tipElement = document.getElementById('methodSwitchTip');
        if (tipElement) {
            tipElement.textContent = message;
            tipElement.className = `method-switch-tip ${type}`;
            tipElement.style.display = 'block';

            // 3秒后自动隐藏提示
            setTimeout(() => {
                tipElement.style.display = 'none';
            }, 3000);
        }
    }

    // 绑定方法选择器事件
    function bindMethodSelectorEvents(uid) {
        const methodSelect = document.getElementById('methodSelect');
        if (methodSelect) {
            methodSelect.addEventListener('change', (e) => {
                const oldMethod = currentMethod;
                currentMethod = e.target.value;
                console.log(`切换请求方法从 ${oldMethod} 到 ${currentMethod}`);

                // 显示切换提示
                const methodNames = {
                    'auto': '智能选择',
                    'sameorigin': '同域请求',
                    'GM_xmlhttpRequest': 'GM请求',
                    'fetch': 'Fetch请求',
                    'iframe': 'iframe请求'
                };

                const newMethodName = methodNames[currentMethod] || currentMethod;
                showMethodSwitchTip(`🔄 已切换到 ${newMethodName}，正在重新加载...`, 'info');

                // 切换方法时重置到第1页，避免页数错误
                console.log('切换方法，重置到第1页');
                loadThreadPage(uid, 1, true);
            });
        }
    }

    // 添加增强主题列表到页面
    function addEnhancedThreadListToPage() {
        console.log('=== GiantessNight 增强脚本 2.1 移动端优化版开始执行 ===');
        console.log('当前URL:', window.location.href);
        console.log('是否为移动版页面:', isMobilePage());
        console.log('User-Agent:', navigator.userAgent);

        const availableMethods = detectAvailableMethods();
        console.log('可用的请求方法:', availableMethods);

        const uid = getCurrentUserId();
        console.log('获取到的用户ID:', uid);

        if (!uid) {
            console.log('未找到用户ID，脚本退出');
            return;
        }

        // 创建容器
        const containerDiv = document.createElement('div');

        // 添加方法选择器
        containerDiv.innerHTML = createMethodSelector();

        // 创建主题列表容器
        threadContainer = document.createElement('div');
        threadContainer.innerHTML = `
            <div class="loading">
                正在初始化...
                <div class="loading-spinner"></div>
                <br><small>移动端优化版</small>
            </div>
        `;

        containerDiv.appendChild(threadContainer);

        // 尝试插入到合适的位置
        let insertSuccess = false;

        // 方式1: 插入到用户信息区域后面
        const userInfo = document.querySelector('.userinfo, .bm_c, .main');
        if (userInfo && userInfo.parentNode) {
            console.log('找到用户信息区域，在其后插入增强列表');
            userInfo.parentNode.insertBefore(containerDiv, userInfo.nextSibling);
            insertSuccess = true;
        }

        // 方式2: 插入到现有主题列表后面
        if (!insertSuccess) {
            const existingThreadList = document.querySelector('.threadlist');
            if (existingThreadList && existingThreadList.parentNode) {
                console.log('找到现有主题列表，在其后插入增强列表');
                existingThreadList.parentNode.insertBefore(containerDiv, existingThreadList.nextSibling);
                insertSuccess = true;
            }
        }

        // 方式3: 插入到header后面
        if (!insertSuccess) {
            const header = document.querySelector('header.header');
            if (header && header.parentNode) {
                console.log('找到header，在其后插入增强列表');
                header.parentNode.insertBefore(containerDiv, header.nextSibling);
                insertSuccess = true;
            }
        }

        // 方式4: 插入到body末尾
        if (!insertSuccess) {
            console.log('未找到合适位置，插入到body末尾');
            document.body.appendChild(containerDiv);
        }

        // 设置全局变量
        currentUid = uid;

        // 绑定方法选择器事件
        bindMethodSelectorEvents(uid);

        // 加载第一页主题列表
        console.log('开始加载第一页用户主题列表...');
        loadThreadPage(uid, 1);
    }

    // 页面加载完成后执行
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', addEnhancedThreadListToPage);
    } else {
        addEnhancedThreadListToPage();
    }

})();