// Carregamento dinâmico dos jogos
document.addEventListener('DOMContentLoaded', function() {
    loadGames();
    setupModal();
});

// Função para carregar jogos do JSON
async function loadGames() {
    const gamesContainer = document.getElementById('games-container');
    
    try {
        // Mostrar loading
        gamesContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
        
        const response = await fetch('jogos.json');
        const games = await response.json();
        
        // Limpar container
        gamesContainer.innerHTML = '';
        
        // Renderizar jogos
        games.forEach((game, index) => {
            const gameCard = createGameCard(game, index);
            gamesContainer.appendChild(gameCard);
        });
        
    } catch (error) {
        console.error('Erro ao carregar jogos:', error);
        gamesContainer.innerHTML = '<p style="text-align: center; color: #ff6b6b;">Erro ao carregar jogos. Tente novamente mais tarde.</p>';
    }
}

// Função para criar card do jogo
function createGameCard(game, index) {
    const card = document.createElement('div');
    card.className = 'game-card';
    card.style.animationDelay = `${index * 0.1}s`;
    
    const formattedDate = formatDate(game.data);
    
    card.innerHTML = `
        <div class="game-banner" style="background-image: url('${game.banner}'); background-size: cover;">
            <span style="background: rgba(0,0,0,0.7); padding: 5px 10px; border-radius: 5px;">
                ${game.campeonato}
            </span>
        </div>
        <div class="game-info">
            <h4>${game.confronto}</h4>
            <div class="game-meta">
                <span>📅 ${formattedDate}</span>
                <span>🕐 ${game.horario}</span>
            </div>
            <button class="watch-btn" onclick="openStream('${game.stream}', '${game.confronto}')">
                ▶️ Assistir Ao Vivo
            </button>
        </div>
    `;
    
    return card;
}

// Função para formatar data
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric'
    };
    return date.toLocaleDateString('pt-BR', options);
}

// Função para abrir stream
function openStream(streamUrl, gameTitle) {
    const modal = document.getElementById('streamModal');
    const iframe = document.getElementById('streamIframe');
    const title = document.getElementById('streamTitle');
    
    title.textContent = gameTitle;
    iframe.src = streamUrl;
    modal.style.display = 'block';
    
    // Adicionar ao histórico para SEO
    if (history.pushState) {
        const newUrl = window.location.pathname + '?watching=' + encodeURIComponent(gameTitle);
        history.pushState({path: newUrl}, '', newUrl);
    }
}

// Função para fechar modal
function closeModal() {
    const modal = document.getElementById('streamModal');
    const iframe = document.getElementById('streamIframe');
    
    modal.style.display = 'none';
    iframe.src = '';
    
    // Voltar URL original
    if (history.pushState) {
        history.pushState({path: window.location.pathname}, '', window.location.pathname);
    }
}

// Configurar modal
function setupModal() {
    // Criar modal se não existir
    if (!document.getElementById('streamModal')) {
        const modal = document.createElement('div');
        modal.id = 'streamModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close" onclick="closeModal()">&times;</span>
                <h3 id="streamTitle" style="color: #00ff88; margin-bottom: 15px;"></h3>
                <iframe id="streamIframe" class="stream-iframe" allowfullscreen></iframe>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    // Fechar modal ao clicar fora
    window.onclick = function(event) {
        const modal = document.getElementById('streamModal');
        if (event.target === modal) {
            closeModal();
        }
    }
    
    // Fechar modal com ESC
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeModal();
        }
    });
}

// Função para filtrar jogos por campeonato (para páginas específicas)
function filterGamesByChampionship(championship) {
    return fetch('jogos.json')
        .then(response => response.json())
        .then(games => games.filter(game => 
            game.campeonato.toLowerCase().includes(championship.toLowerCase())
        ));
}

// Função para filtrar jogos por time (para páginas específicas)
function filterGamesByTeam(teamName) {
    return fetch('jogos.json')
        .then(response => response.json())
        .then(games => games.filter(game => 
            game.confronto.toLowerCase().includes(teamName.toLowerCase())
        ));
}

// Função para carregar jogos filtrados (usada em páginas específicas)
async function loadFilteredGames(filterType, filterValue) {
    const gamesContainer = document.getElementById('games-container');
    
    try {
        gamesContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
        
        let games;
        if (filterType === 'championship') {
            games = await filterGamesByChampionship(filterValue);
        } else if (filterType === 'team') {
            games = await filterGamesByTeam(filterValue);
        }
        
        gamesContainer.innerHTML = '';
        
        if (games.length === 0) {
            gamesContainer.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #888;">
                    <h3>Nenhum jogo encontrado</h3>
                    <p>Não há jogos programados para ${filterValue} no momento.</p>
                    <a href="/" style="color: #00ff88; text-decoration: none; font-weight: bold;">
                        ← Voltar para todos os jogos
                    </a>
                </div>
            `;
            return;
        }
        
        games.forEach((game, index) => {
            const gameCard = createGameCard(game, index);
            gamesContainer.appendChild(gameCard);
        });
        
    } catch (error) {
        console.error('Erro ao carregar jogos filtrados:', error);
        gamesContainer.innerHTML = '<p style="text-align: center; color: #ff6b6b;">Erro ao carregar jogos.</p>';
    }
}

// Smooth scroll para navegação
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Lazy loading para imagens
function setupLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy-load');
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px 0px',
            threshold: 0.01
        });
        
        images.forEach(img => {
            img.classList.add('lazy-load');
            imageObserver.observe(img);
        });
    } else {
        // Fallback para navegadores sem suporte
        images.forEach(img => {
            img.src = img.dataset.src;
            img.classList.add('loaded');
        });
    }
}

// Inicializar lazy loading quando DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupLazyLoading);
} else {
    setupLazyLoading();
}

// Analytics simples
function trackEvent(action, category = 'User Interaction') {
    console.log(`Analytics: ${category} - ${action}`);
    // Aqui você pode integrar com Google Analytics ou outra ferramenta
    
    // Exemplo de integração com Google Analytics (gtag)
    if (typeof gtag !== 'undefined') {
        gtag('event', action, {
            event_category: category,
            event_label: window.location.pathname
        });
    }
}

// Performance monitoring
function monitorPerformance() {
    if ('performance' in window) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = performance.getEntriesByType('navigation')[0];
                const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
                console.log(`Page load time: ${loadTime}ms`);
                trackEvent('page_load_time', 'Performance', loadTime);
            }, 0);
        });
    }
}

// Preload critical resources
function preloadCriticalResources() {
    const criticalImages = [
        'https://via.placeholder.com/400x200/1a1a1a/00ff88?text=Flamengo+vs+Palmeiras',
        'https://via.placeholder.com/400x200/1a1a1a/00ff88?text=Real+Madrid+vs+Barcelona'
    ];
    
    criticalImages.forEach(src => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = src;
        document.head.appendChild(link);
    });
}

// Service Worker registration (for caching)
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('SW registered: ', registration);
                })
                .catch(registrationError => {
                    console.log('SW registration failed: ', registrationError);
                });
        });
    }
}

function trackPageView(page) {
    console.log(`Página visualizada: ${page}`);
    // Aqui você pode integrar com Google Analytics ou similar
}

// Rastrear visualização da página
trackPageView(window.location.pathname);

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    loadGames();
    setupModal();
    setupLazyLoading();
    monitorPerformance();
    preloadCriticalResources();
    
    // Track page view
    trackEvent('page_view', 'Navigation');
    
    // Register service worker for caching (optional)
    // registerServiceWorker();
    
    // Add loading animation removal
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
});

// Error handling
window.addEventListener('error', (e) => {
    console.error('JavaScript error:', e.error);
    trackEvent('javascript_error', 'Error', e.error.message);
});

// Unhandled promise rejection handling
window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    trackEvent('promise_rejection', 'Error', e.reason);
});

// Service Worker para cache (opcional - melhora performance)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('SW registrado com sucesso:', registration.scope);
            })
            .catch(function(error) {
                console.log('Falha ao registrar SW:', error);
            });
    });
}