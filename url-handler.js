// URL Handler for clean URLs without .html extension
(function() {
    // Check if current URL doesn't have .html and file doesn't exist
    const currentPath = window.location.pathname;
    
    // List of pages that should have .html extension
    const pages = [
        'flamengo',
        'palmeiras', 
        'corinthians',
        'real-madrid',
        'brasileirao',
        'libertadores',
        'champions-league',
        'la-liga'
    ];
    
    // If current path matches a page and doesn't end with .html
    if (pages.includes(currentPath.substring(1)) && !currentPath.endsWith('.html')) {
        // Try to load the .html version
        window.location.replace(currentPath + '.html');
    }
    
    // Handle 404 errors - redirect to home with notification
    function handle404() {
        // Check if we're not already on the home page
        if (currentPath !== '/' && currentPath !== '/index.html') {
            // Check if the current page exists by trying to fetch it
            fetch(window.location.href)
                .then(response => {
                    if (!response.ok && response.status === 404) {
                        // Page not found, redirect to home with notification
                        const notFoundPage = currentPath.substring(1); // Remove leading slash
                        window.location.href = '/?notfound=' + encodeURIComponent(notFoundPage);
                    }
                })
                .catch(() => {
                    // Network error or page not found, redirect to home
                    const notFoundPage = currentPath.substring(1);
                    window.location.href = '/?notfound=' + encodeURIComponent(notFoundPage);
                });
        }
    }
    
    // Show notification if redirected from 404
    function showNotFoundNotification() {
        const urlParams = new URLSearchParams(window.location.search);
        const notFoundPage = urlParams.get('notfound');
        
        if (notFoundPage) {
            // Create notification element
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: linear-gradient(135deg, #ff6b6b, #ee5a24);
                color: white;
                padding: 15px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                z-index: 10000;
                font-family: Arial, sans-serif;
                font-size: 14px;
                max-width: 300px;
                animation: slideIn 0.3s ease-out;
            `;
            
            notification.innerHTML = `
                <strong>Página não encontrada!</strong><br>
                A página "${notFoundPage}" não existe.<br>
                Você foi redirecionado para a página inicial.
                <button onclick="this.parentElement.remove()" style="
                    background: rgba(255,255,255,0.2);
                    border: none;
                    color: white;
                    padding: 5px 10px;
                    border-radius: 4px;
                    cursor: pointer;
                    float: right;
                    margin-top: 10px;
                ">✕</button>
            `;
            
            // Add CSS animation
            const style = document.createElement('style');
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
            
            document.body.appendChild(notification);
            
            // Auto remove after 5 seconds
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 5000);
            
            // Clean URL by removing the notfound parameter
            const cleanUrl = window.location.protocol + '//' + window.location.host + window.location.pathname;
            window.history.replaceState({}, document.title, cleanUrl);
        }
    }
    
    // Handle clicks on internal links
    document.addEventListener('DOMContentLoaded', function() {
        // Show notification if redirected from 404
        showNotFoundNotification();
        
        // Update all internal links to remove .html extension when displayed
        const links = document.querySelectorAll('a[href$=".html"]');
        links.forEach(link => {
            const href = link.getAttribute('href');
            if (href && href.endsWith('.html') && !href.startsWith('http')) {
                // Update the href to clean URL
                const cleanUrl = href.replace('.html', '');
                link.setAttribute('href', cleanUrl);
                
                // Add click handler to redirect to actual .html file
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    window.location.href = href; // Go to actual .html file
                });
            }
        });
    });
    
    // Check for 404 on page load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', handle404);
    } else {
        handle404();
    }
})();