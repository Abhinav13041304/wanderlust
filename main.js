console.log('Wanderlust initializing...');

document.addEventListener('DOMContentLoaded', () => {
    // Select the navbar
    const navbar = document.querySelector('.navbar');
    
    // Add scroll listener for subtle background adjustment on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.85)';
            navbar.style.boxShadow = 'var(--shadow-heavy)';
        } else {
            navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.6)';
            navbar.style.boxShadow = 'var(--shadow-elegant)';
        }
    });

    // Mobile menu toggle (simple log for now, as mobile menu is not fully designed in layout)
    const mobileMenuBtn = document.querySelector('.mobile-only');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            console.log('Mobile menu toggled');
            // Normally this would toggle a .show class on the navbar-links
        });
    }
});
