/* ==========================================================================
   RAFAEL OMORI | PORTFOLIO JAVASCRIPT LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // Inicializar Lucide Icons
    lucide.createIcons();

    // Atualizar ano do rodapé dinamicamente
    const currentYearEl = document.getElementById('currentYear');
    if (currentYearEl) {
        currentYearEl.textContent = new Date().getFullYear();
    }

    /* --------------------------------------------------------------------------
       1. CURSOR INTERATIVO PERSONALIZADO
       -------------------------------------------------------------------------- */
    const cursorDot = document.getElementById('cursorDot');
    const cursorRing = document.getElementById('cursorRing');
    
    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let cursorVisible = false;

    // Acompanhar o mouse
    document.addEventListener('mousemove', (e) => {
        if (!cursorVisible) {
            cursorDot.style.opacity = '1';
            cursorRing.style.opacity = '1';
            cursorVisible = true;
        }

        mouseX = e.clientX;
        mouseY = e.clientY;

        // Posicionar ponto central usando propriedades customizadas CSS (aceleração por GPU)
        cursorDot.style.setProperty('--cursor-x', `${mouseX}px`);
        cursorDot.style.setProperty('--cursor-y', `${mouseY}px`);
    });

    // Loop de animação física para suavizar o anel externo (cursorRing)
    function updateCursor() {
        // Interpolação linear (LERP) para movimento suave do cursor ring
        const ease = 0.15; 
        ringX += (mouseX - ringX) * ease;
        ringY += (mouseY - ringY) * ease;

        cursorRing.style.setProperty('--ring-x', `${ringX}px`);
        cursorRing.style.setProperty('--ring-y', `${ringY}px`);

        requestAnimationFrame(updateCursor);
    }
    updateCursor();

    // Adicionar efeito ao sair da janela
    document.addEventListener('mouseleave', () => {
        cursorDot.style.opacity = '0';
        cursorRing.style.opacity = '0';
        cursorVisible = false;
    });

    // Delegação de eventos nativa e ultra-performante para o estado hover do cursor
    // Substitui MutationObserver e listeners individuais, reduzindo de milhares para apenas dois listeners globais.
    document.addEventListener('mouseover', (e) => {
        const hoverTarget = e.target.closest('.cursor-hover, a, button, select, input, textarea, .draggable-item');
        if (hoverTarget) {
            document.body.classList.add('cursor-active');
        }
    });

    document.addEventListener('mouseout', (e) => {
        const hoverTarget = e.target.closest('.cursor-hover, a, button, select, input, textarea, .draggable-item');
        if (hoverTarget) {
            // Garante que o cursor só perca o estado ativo se sair completamente de elementos interativos
            if (!e.relatedTarget || !e.relatedTarget.closest('.cursor-hover, a, button, select, input, textarea, .draggable-item')) {
                document.body.classList.remove('cursor-active');
            }
        }
    });


    /* --------------------------------------------------------------------------
       2. SCROLL HEADER & ANIMAÇÃO DE NAVEGAÇÃO
       -------------------------------------------------------------------------- */
    const header = document.querySelector('.main-header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile Menu Toggle
    const mobileToggle = document.querySelector('.mobile-nav-toggle');
    const navBar = document.querySelector('.nav-bar');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            const expanded = mobileToggle.getAttribute('aria-expanded') === 'true' || false;
            mobileToggle.setAttribute('aria-expanded', !expanded);
            
            // Adiciona classe de exibição mobile
            navBar.classList.toggle('active-mobile');
            mobileToggle.classList.toggle('active');
        });
    }

    // Fechar menu mobile ao clicar em um link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navBar.classList.contains('active-mobile')) {
                navBar.classList.remove('active-mobile');
                mobileToggle.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
            }
        });
    });


    /* --------------------------------------------------------------------------
       3. ALTERNADOR DE TEMA (DARK / LIGHT)
       -------------------------------------------------------------------------- */
    const themeToggleBtn = document.getElementById('themeToggle');
    
    // Verificar se há preferência salva no localStorage
    const savedTheme = localStorage.getItem('theme') || 'dark';
    
    if (savedTheme === 'light') {
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
        document.body.classList.add('dark-theme');
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            if (document.body.classList.contains('dark-theme')) {
                document.body.classList.remove('dark-theme');
                document.body.classList.add('light-theme');
                localStorage.setItem('theme', 'light');
                showToast("Tema claro ativado");
            } else {
                document.body.classList.remove('light-theme');
                document.body.classList.add('dark-theme');
                localStorage.setItem('theme', 'dark');
                showToast("Tema escuro ativado");
            }
        });
    }


    /* --------------------------------------------------------------------------
       4. PERSPECTIVA 3D DO HERO CARD
       -------------------------------------------------------------------------- */
    const heroCard = document.getElementById('heroCard');
    
    if (heroCard) {
        heroCard.addEventListener('mousemove', (e) => {
            const rect = heroCard.getBoundingClientRect();
            
            // Coordenadas relativas ao centro do card
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Definir variáveis CSS customizadas para o brilho do card
            heroCard.style.setProperty('--x', `${e.clientX - rect.left}px`);
            heroCard.style.setProperty('--y', `${e.clientY - rect.top}px`);
            
            // Ângulo de rotação máxima de 15 graus
            const rotateX = -(y / (rect.height / 2)) * 15;
            const rotateY = (x / (rect.width / 2)) * 15;
            
            heroCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });

        heroCard.addEventListener('mouseleave', () => {
            heroCard.style.transform = `rotateX(5deg) rotateY(-10deg) scale(1)`;
        });
    }


    /* --------------------------------------------------------------------------
       5. ANIMAÇÕES DE SCROLL REVEAL (INTERSECTION OBSERVER)
       -------------------------------------------------------------------------- */
    const revealElements = document.querySelectorAll('.scroll-reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Desligar o observador para esse elemento após revelado
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });


    /* --------------------------------------------------------------------------
       6. ANIMAÇÃO DOS CONTADORES E ESTATÍSTICAS
       -------------------------------------------------------------------------- */
    const statsSection = document.querySelector('.stats-grid');
    const statNumbers = document.querySelectorAll('.stat-number');
    let animatedStats = false;

    const animateCounters = () => {
        statNumbers.forEach(numberEl => {
            const target = +numberEl.getAttribute('data-target');
            const duration = 2000; // 2 segundos
            const startTime = performance.now();

            const updateCount = (currentTime) => {
                const elapsedTime = currentTime - startTime;
                const progress = Math.min(elapsedTime / duration, 1);
                
                // Função de easing out cubic
                const easeProgress = 1 - Math.pow(1 - progress, 3);
                
                const currentValue = Math.floor(easeProgress * target);
                
                if (target === 5) {
                    numberEl.textContent = `${currentValue}+`;
                } else if (target === 100) {
                    numberEl.textContent = `${currentValue}%`;
                } else {
                    numberEl.textContent = currentValue;
                }

                if (progress < 1) {
                    requestAnimationFrame(updateCount);
                } else {
                    if (target === 5) numberEl.textContent = '5+';
                    else if (target === 40) numberEl.textContent = '40';
                    else if (target === 100) numberEl.textContent = '100%';
                }
            };

            requestAnimationFrame(updateCount);
        });
    };

    if (statsSection) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !animatedStats) {
                    animateCounters();
                    animatedStats = true;
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        statsObserver.observe(statsSection);
    }


    /* --------------------------------------------------------------------------
       7. FILTRAGEM DO PORTFÓLIO (WORKS GRID)
       -------------------------------------------------------------------------- */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const workCards = document.querySelectorAll('.work-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remover ativo dos outros
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            workCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');

                if (filterValue === 'all' || cardCategory === filterValue) {
                    // Transição de fade-in e escala suave
                    card.classList.remove('filtered-out');
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    // Fade-out suave
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.92)';
                    setTimeout(() => {
                        card.classList.add('filtered-out');
                    }, 350);
                }
            });
        });
    });


    /* --------------------------------------------------------------------------
       8. PLAYGROUND DE CUSTOMIZAÇÃO INTERATIVA
       -------------------------------------------------------------------------- */
    
    // Tópico 8A: Mudança de Cor Ativa (Accent Color)
    const colorButtons = document.querySelectorAll('.color-btn');
    colorButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            colorButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const color = btn.getAttribute('data-color');
            document.documentElement.style.setProperty('--color-accent', color);
            
            // Gerar variações de opacidade para a propriedade CSS de brilho
            const glowColor = color.replace('1)', '0.45)');
            document.documentElement.style.setProperty('--color-accent-glow', glowColor);

            showToast("Cor de destaque atualizada!");
        });
    });

    // Tópico 8B: Slider de Desfoque (Glassmorphic Blur)
    const blurSlider = document.getElementById('blurSlider');
    const blurValLabel = document.getElementById('blurVal');
    const draggableGlass = document.querySelector('.glass-card-drag');

    if (blurSlider) {
        blurSlider.addEventListener('input', (e) => {
            const val = e.target.value;
            blurValLabel.textContent = val;
            
            // Atualizar o desfoque do elemento de arraste e outras áreas glassmorphic
            if (draggableGlass) {
                draggableGlass.style.backdropFilter = `blur(${val}px)`;
                draggableGlass.style.webkitBackdropFilter = `blur(${val}px)`;
            }
        });
    }

    // Tópico 8C: Pausar/Continuar Animações dos Orbes de Fundo
    const toggleBgAnimBtn = document.getElementById('toggleBgAnim');
    const orbs = document.querySelectorAll('.orb');
    let orbsMoving = true;

    if (toggleBgAnimBtn) {
        toggleBgAnimBtn.addEventListener('click', () => {
            orbsMoving = !orbsMoving;
            
            orbs.forEach(orb => {
                orb.style.animationPlayState = orbsMoving ? 'running' : 'paused';
            });

            // Atualizar ícone e texto
            if (orbsMoving) {
                toggleBgAnimBtn.innerHTML = `<span>Pausar Orbes</span><i data-lucide="pause"></i>`;
                showToast("Orbes de fundo em movimento");
            } else {
                toggleBgAnimBtn.innerHTML = `<span>Mover Orbes</span><i data-lucide="play"></i>`;
                showToast("Orbes de fundo pausadas");
            }
            lucide.createIcons(); // Recriar novos ícones inseridos pelo innerHTML
        });
    }

    // Tópico 8D: Drag and Drop de Itens no Playground (Canvas)
    const canvasArea = document.getElementById('canvasArea');
    const draggableItems = document.querySelectorAll('.draggable-item');

    let activeItem = null;
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;
    let highestZIndex = 20;

    draggableItems.forEach(item => {
        item.addEventListener('mousedown', dragStart);
        item.addEventListener('touchstart', dragStart, { passive: false });
    });

    function dragStart(e) {
        // Permitir clique em inputs ou links dentro de caixas de drag se houver
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') return;

        e.preventDefault();
        
        activeItem = this;
        highestZIndex++;
        activeItem.style.zIndex = highestZIndex; // Trazer item arrastado para frente

        // Suporte para mobile e desktop
        const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;

        startX = clientX;
        startY = clientY;

        // Obter valores iniciais físicos de left/top
        initialLeft = activeItem.offsetLeft;
        initialTop = activeItem.offsetTop;

        document.addEventListener('mousemove', dragMove);
        document.addEventListener('touchmove', dragMove, { passive: false });
        
        document.addEventListener('mouseup', dragEnd);
        document.addEventListener('touchend', dragEnd);
    }

    function dragMove(e) {
        if (!activeItem) return;
        e.preventDefault();

        const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;

        // Delta de movimento
        const dx = clientX - startX;
        const dy = clientY - startY;

        // Nova posição desejada
        let newLeft = initialLeft + dx;
        let newTop = initialTop + dy;

        // Limites para que o item não saia totalmente do container do canvas
        const canvasRect = canvasArea.getBoundingClientRect();
        const itemRect = activeItem.getBoundingClientRect();

        const maxLeft = canvasRect.width - itemRect.width;
        const maxTop = canvasRect.height - itemRect.height;

        // Restrição dentro da caixa do Canvas
        newLeft = Math.max(0, Math.min(newLeft, maxLeft));
        newTop = Math.max(0, Math.min(newTop, maxTop));

        // Aplicar posições em porcentagem para manter a responsividade fluida
        const leftPercent = (newLeft / canvasRect.width) * 100;
        const topPercent = (newTop / canvasRect.height) * 100;

        activeItem.style.left = `${leftPercent}%`;
        activeItem.style.top = `${topPercent}%`;
    }

    function dragEnd() {
        if (activeItem) {
            document.removeEventListener('mousemove', dragMove);
            document.removeEventListener('touchmove', dragMove);
            document.removeEventListener('mouseup', dragEnd);
            document.removeEventListener('touchend', dragEnd);
            
            showToast("Elemento posicionado!", 1500);
            activeItem = null;
        }
    }


    /* --------------------------------------------------------------------------
       9. COPIAR E-MAIL E TOAST NOTIFICATION SYSTEM
       -------------------------------------------------------------------------- */
    const emailCopyBtn = document.getElementById('emailCopyBtn');
    
    if (emailCopyBtn) {
        emailCopyBtn.addEventListener('click', () => {
            const emailAddress = "contato@rafaelomori.design";
            
            navigator.clipboard.writeText(emailAddress)
                .then(() => {
                    // Mostrar Feedback visual
                    const iconCopy = emailCopyBtn.querySelector('.icon-copy');
                    const iconCheck = emailCopyBtn.querySelector('.icon-check');

                    iconCopy.style.display = 'none';
                    iconCheck.style.display = 'inline-block';
                    
                    showToast("E-mail copiado para a área de transferência!");

                    // Reverter ícone após 2.5 segundos
                    setTimeout(() => {
                        iconCopy.style.display = 'inline-block';
                        iconCheck.style.display = 'none';
                    }, 2500);
                })
                .catch(err => {
                    console.error('Falha ao copiar: ', err);
                    showToast("Oops, falha ao copiar e-mail.", 3000);
                });
        });
    }

    // Gerenciador de Toast
    function showToast(message, duration = 3000) {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;

        // Criar elemento toast
        const toast = document.createElement('div');
        toast.className = 'toast blur-backdrop';
        toast.innerHTML = `
            <span class="toast-icon"><i data-lucide="check-circle-2"></i></span>
            <span class="toast-message">${message}</span>
        `;

        toastContainer.appendChild(toast);
        lucide.createIcons(); // Instanciar ícone no novo elemento

        // Forçar renderização de transição
        setTimeout(() => {
            toast.classList.add('show');
        }, 50);

        // Remover toast após a duração
        setTimeout(() => {
            toast.classList.remove('show');
            // Esperar animação CSS terminar antes de remover do DOM
            setTimeout(() => {
                toast.remove();
            }, 400);
        }, duration);
    }


    /* --------------------------------------------------------------------------
       10. SIMULAÇÃO DE SUBMISSÃO DE FORMULÁRIO DE CONTATO
       -------------------------------------------------------------------------- */
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('.btn-submit');
            const originalText = submitBtn.innerHTML;
            
            // Feedback de carregamento
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<span>Enviando...</span><i data-lucide="loader-2" class="animate-spin"></i>`;
            lucide.createIcons();

            // Simular atraso na rede
            setTimeout(() => {
                showToast("Mensagem enviada com sucesso! Entrarei em contato em breve.");
                contactForm.reset();
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
                lucide.createIcons();
            }, 1800);
        });
    }

    // CSS auxiliar dinâmico para animação de loader spin
    const styleLoader = document.createElement('style');
    styleLoader.innerHTML = `
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        .animate-spin {
            animation: spin 1s linear infinite;
        }
        .active-mobile {
            display: flex !important;
            flex-direction: column;
            position: fixed;
            top: 104px;
            left: 24px;
            width: calc(100% - 48px);
            background: var(--color-surface-solid) !important;
            border: 1px solid var(--color-border);
            border-radius: var(--radius-md);
            padding: 30px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.15);
            z-index: 999;
        }
        .active-mobile .nav-list {
            flex-direction: column;
            gap: 20px;
            align-items: center;
        }
        .mobile-nav-toggle.active .bar:nth-child(1) {
            transform: translateY(8px) rotate(45deg);
        }
        .mobile-nav-toggle.active .bar:nth-child(2) {
            opacity: 0;
        }
        .mobile-nav-toggle.active .bar:nth-child(3) {
            transform: translateY(-8px) rotate(-45deg);
        }
    `;
    document.head.appendChild(styleLoader);

});
