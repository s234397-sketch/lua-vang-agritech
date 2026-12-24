(function () {
    if (window.__luaVangNoticeUiLoaded) return;
    window.__luaVangNoticeUiLoaded = true;

    const style = document.createElement('style');
    style.textContent = `
        .lv-notice-backdrop {
            position: fixed;
            inset: 0;
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow-y: auto;
            padding: max(1rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) max(1rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left));
            background: rgba(3, 35, 27, 0.48);
            -webkit-backdrop-filter: blur(5px);
            backdrop-filter: blur(5px);
            overscroll-behavior: contain;
        }
        .lv-notice-card {
            box-sizing: border-box;
            width: min(100%, 28rem);
            max-width: 28rem;
            max-height: calc(100vh - 2rem);
            max-height: calc(100dvh - 2rem);
            overflow-y: auto;
            padding: 1.5rem;
            color: #1f2937;
            background: linear-gradient(165deg, rgba(255, 255, 255, 0.98), rgba(236, 253, 245, 0.96));
            border: 1px solid rgba(167, 243, 208, 0.78);
            border-radius: 1.5rem;
            box-shadow: 0 25px 60px -16px rgba(3, 35, 27, 0.38);
            -webkit-backdrop-filter: blur(16px);
            backdrop-filter: blur(16px);
            overscroll-behavior: contain;
            animation: lv-notice-pop 380ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }
        .lv-notice-card > div:first-child {
            border: 1px solid rgba(6, 78, 59, 0.08);
        }
        .lv-notice-message {
            white-space: pre-line;
            overflow-wrap: anywhere;
        }
        .lv-notice-actions {
            display: flex;
            flex-wrap: wrap;
            justify-content: flex-end;
            gap: 0.75rem;
            margin-top: 1.5rem;
        }
        .lv-notice-button {
            box-sizing: border-box;
            min-width: 6rem;
            padding: 0.625rem 1.5rem;
            border: 0;
            border-radius: 0.75rem;
            font: inherit;
            font-weight: 600;
            cursor: pointer;
            transition: background-color 160ms ease, scale 160ms ease;
        }
        .lv-notice-button:hover {
            scale: 1.02;
        }
        .lv-notice-button:active {
            scale: 0.97;
        }
        .lv-notice-button:focus-visible {
            outline: 3px solid rgba(16, 185, 129, 0.35);
            outline-offset: 2px;
        }
        .lv-notice-primary {
            color: #fff;
            background: linear-gradient(120deg, #064e3b, #047857);
            box-shadow: 0 6px 16px rgba(6, 78, 59, 0.18);
        }
        .lv-notice-primary:hover {
            background: linear-gradient(120deg, #065f46, #059669);
        }
        .lv-notice-danger {
            color: #fff;
            background: linear-gradient(120deg, #b91c1c, #dc2626);
            box-shadow: 0 6px 16px rgba(153, 27, 27, 0.18);
        }
        .lv-notice-danger:hover {
            background: linear-gradient(120deg, #991b1b, #b91c1c);
        }
        .lv-notice-cancel {
            color: #064e3b;
            background: rgba(209, 250, 229, 0.78);
            border: 1px solid rgba(6, 78, 59, 0.12);
        }
        .lv-notice-cancel:hover {
            background: #a7f3d0;
        }
        @keyframes lv-notice-pop {
            0% { opacity: 0; transform: translateY(8px) scale(0.92); }
            70% { opacity: 1; transform: translateY(0) scale(1.02); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
            .lv-notice-card { animation: none; }
            .lv-notice-button { transition: none; }
            .lv-notice-button:hover,
            .lv-notice-button:active { scale: none; }
        }
        @media (max-width: 480px) {
            .lv-notice-backdrop {
                align-items: center;
                padding: max(0.75rem, env(safe-area-inset-top)) max(0.75rem, env(safe-area-inset-right)) max(0.75rem, env(safe-area-inset-bottom)) max(0.75rem, env(safe-area-inset-left));
            }
            .lv-notice-card {
                width: 100%;
                max-height: calc(100vh - 1.5rem);
                max-height: calc(100dvh - 1.5rem);
                padding: 1.25rem;
                border-radius: 1.25rem;
            }
            .lv-notice-actions {
                justify-content: flex-start;
            }
            .lv-notice-button {
                flex: 1 1 6rem;
                min-width: 0;
                padding: 0.7rem 0.8rem;
            }
        }
    `;
    document.head.appendChild(style);

    const queue = [];
    let active = false;

    function classify(message) {
        const normalized = message.toLocaleLowerCase('vi');
        if (['lỗi', 'thất bại', 'sai', 'không thể', '❌'].some(term => normalized.includes(term))) {
            return {
                title: 'Có lỗi xảy ra',
                iconColor: '#dc2626',
                iconBackground: '#fef2f2',
                icon: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 8v5m0 3h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
            };
        }
        if (['thành công', 'hoàn tất', '✅'].some(term => normalized.includes(term))) {
            return {
                title: 'Thông báo thành công',
                iconColor: '#064e3b',
                iconBackground: '#ecfdf5',
                icon: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12 4 4L19 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
            };
        }
        return {
            title: 'Lúa Vàng thông báo',
            iconColor: '#d97706',
            iconBackground: '#fffbeb',
            icon: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M12 11v5m0-8h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        };
    }

    function cleanMessage(message) {
        return message.replace(/^\s*(?:(?:✅|❌|⚠️|⏱️)\s*)+/u, '').trim();
    }

    function enqueue(message, isConfirmation) {
        return new Promise(resolve => {
            queue.push({
                message: message == null ? '' : String(message),
                isConfirmation,
                resolve
            });
            renderNext();
        });
    }

    function renderNext() {
        if (active || queue.length === 0) return;
        active = true;

        const item = queue.shift();
        const meta = classify(item.message);
        const destructive = /xóa|hủy|huy|delete|cancel/i.test(item.message);
        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/45 backdrop-blur-xs lv-notice-backdrop';
        overlay.setAttribute('role', 'presentation');

        const dialog = document.createElement('section');
        dialog.className = 'rounded-3xl max-w-md w-[92%] p-6 shadow-2xl border border-[#064e3b]/15 lv-notice-card';
        dialog.setAttribute('role', 'alertdialog');
        dialog.setAttribute('aria-modal', 'true');
        dialog.setAttribute('aria-labelledby', 'lv-notice-title');
        dialog.setAttribute('aria-describedby', 'lv-notice-message');

        const icon = document.createElement('div');
        icon.className = 'flex h-14 w-14 items-center justify-center rounded-full';
        icon.style.color = meta.iconColor;
        icon.style.backgroundColor = meta.iconBackground;
        icon.innerHTML = meta.icon;
        icon.firstElementChild.setAttribute('width', '28');
        icon.firstElementChild.setAttribute('height', '28');

        const title = document.createElement('h2');
        title.id = 'lv-notice-title';
        title.className = 'mt-4 text-xl font-extrabold text-[#064e3b]';
        title.textContent = item.isConfirmation && destructive ? 'Xác nhận thao tác' : meta.title;

        const body = document.createElement('p');
        body.id = 'lv-notice-message';
        body.className = 'lv-notice-message mt-2 text-sm leading-relaxed text-gray-700';
        body.textContent = cleanMessage(item.message);

        const actions = document.createElement('div');
        actions.className = 'lv-notice-actions';

        const cancel = item.isConfirmation ? document.createElement('button') : null;
        if (cancel) {
            cancel.type = 'button';
            cancel.className = 'lv-notice-button lv-notice-cancel';
            cancel.textContent = 'Hủy bỏ';
        }

        const primary = document.createElement('button');
        primary.type = 'button';
        primary.className = `lv-notice-button ${item.isConfirmation && destructive ? 'lv-notice-danger' : 'lv-notice-primary'}`;
        primary.textContent = item.isConfirmation ? 'Xác nhận' : 'Đóng';

        let closed = false;
        function close(result) {
            if (closed) return;
            closed = true;
            document.removeEventListener('keydown', onKeyDown);
            overlay.remove();
            active = false;
            item.resolve(result);
            renderNext();
        }

        function onKeyDown(event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                close(item.isConfirmation ? false : undefined);
            } else if (event.key === 'Enter') {
                event.preventDefault();
                close(item.isConfirmation ? true : undefined);
            }
        }

        if (cancel) {
            cancel.addEventListener('click', () => close(false));
            actions.appendChild(cancel);
        }
        primary.addEventListener('click', () => close(item.isConfirmation ? true : undefined));
        actions.appendChild(primary);

        dialog.append(icon, title, body, actions);
        overlay.appendChild(dialog);
        (document.body || document.documentElement).appendChild(overlay);
        document.addEventListener('keydown', onKeyDown);
        (cancel || primary).focus();
    }

    window.hienThongBao = function (noiDung) {
        return enqueue(noiDung, false);
    };

    window.xacNhanThongBao = function (noiDung) {
        return enqueue(noiDung, true);
    };

    window.alert = function (msg) {
        return window.hienThongBao(msg);
    };
})();
