<template>
  <nav class="navbar">
    <div class="navbar-content">
      <router-link to="/" class="navbar-brand">
        <div class="navbar-logo">
          <div class="logo-icon"></div>
        </div>
        <span class="brand-text">MediMate</span>
      </router-link>

      <ul class="navbar-nav">
        <li>
          <router-link to="/" class="navbar-link" exact-active-class="active">
            <div class="nav-icon">
              <div class="overview-icon"></div>
            </div>
            <span class="nav-text">Overview</span>
          </router-link>
        </li>
        <li>
          <router-link to="/medications" class="navbar-link" active-class="active">
            <div class="nav-icon">
              <div class="medications-icon"></div>
            </div>
            <span class="nav-text">Medications</span>
          </router-link>
        </li>
        <li>
          <router-link to="/schedule" class="navbar-link" active-class="active">
            <div class="nav-icon">
              <div class="schedule-icon"></div>
            </div>
            <span class="nav-text">Schedule</span>
          </router-link>
        </li>
        <li>
          <router-link to="/analytics" class="navbar-link" active-class="active">
            <div class="nav-icon">
              <div class="analytics-icon"></div>
            </div>
            <span class="nav-text">Analytics</span>
          </router-link>
        </li>
      </ul>
    </div>
  </nav>
</template>

<script>
export default {
  name: 'Navigation'
}
</script>

<style scoped>
.navbar {
  background: #ffffff;
  border-bottom: 1px solid #e5e5e7;
  position: sticky;
  top: 0;
  z-index: 100;
  height: 60px;
  backdrop-filter: blur(20px);
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.05);
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.navbar-brand:hover {
  transform: translateY(-1px);
}

.navbar-logo {
  width: 32px;
  height: 32px;
  background: #007aff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.logo-icon {
  width: 16px;
  height: 16px;
  background: white;
  border-radius: 2px;
  position: relative;
}

.logo-icon::before {
  content: '';
  position: absolute;
  top: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 10px;
  height: 3px;
  background: white;
  border-radius: 1.5px 1.5px 0 0;
}

.logo-icon::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 6px;
  height: 1px;
  background: #007aff;
  border-radius: 0.5px;
}

.brand-text {
  font-size: 1.3rem;
  font-weight: 700;
  color: #1d1d1f;
  letter-spacing: -0.3px;
}

.navbar-nav {
  display: flex;
  gap: 8px;
  list-style: none;
  height: 100%;
  margin: 0;
  padding: 0;
}

.navbar-nav li {
  height: 100%;
}

.navbar-link {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 100%;
  padding: 0 20px;
  font-size: 0.9rem;
  color: #86868b;
  text-decoration: none;
  transition: all 0.2s ease;
  border-bottom: 3px solid transparent;
  position: relative;
  font-weight: 500;
}

.navbar-link:hover {
  color: #1d1d1f;
  background: #fbfbfd;
}

.navbar-link.active {
  color: #007aff;
  border-bottom-color: #007aff;
  background: linear-gradient(to bottom, #f8f9ff, #ffffff);
}

.navbar-link.active::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: #007aff;
  opacity: 0.1;
}

.nav-icon {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.overview-icon, .medications-icon, .schedule-icon, .analytics-icon {
  width: 16px;
  height: 16px;
  position: relative;
  transition: all 0.2s ease;
}

/* Overview Icon (Home) */
.overview-icon {
  background: #86868b;
  border-radius: 2px;
  clip-path: polygon(0 0, 100% 0, 100% 60%, 60% 60%, 60% 100%, 0 100%);
}

.navbar-link.active .overview-icon {
  background: #007aff;
}

.navbar-link:hover .overview-icon {
  background: #1d1d1f;
}

/* Medications Icon (Pill Bottle) */
.medications-icon {
  background: #86868b;
  border-radius: 2px;
  position: relative;
}

.medications-icon::before {
  content: '';
  position: absolute;
  top: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 10px;
  height: 3px;
  background: #86868b;
  border-radius: 1.5px 1.5px 0 0;
}

.medications-icon::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 6px;
  height: 1px;
  background: white;
  border-radius: 0.5px;
}

.navbar-link.active .medications-icon,
.navbar-link.active .medications-icon::before {
  background: #007aff;
}

.navbar-link:hover .medications-icon,
.navbar-link:hover .medications-icon::before {
  background: #1d1d1f;
}

/* Schedule Icon (Calendar) */
.schedule-icon {
  background: transparent;
  border: 2px solid #86868b;
  border-radius: 2px;
  position: relative;
}

.schedule-icon::before {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  right: 2px;
  height: 1px;
  background: #86868b;
}

.schedule-icon::after {
  content: '';
  position: absolute;
  top: 5px;
  left: 4px;
  width: 1px;
  height: 5px;
  background: #86868b;
}

.schedule-icon::after {
  content: '';
  position: absolute;
  top: 5px;
  left: 4px;
  width: 1px;
  height: 5px;
  background: #86868b;
}

.schedule-icon::before {
  content: '';
  position: absolute;
  top: 5px;
  right: 4px;
  width: 1px;
  height: 5px;
  background: #86868b;
}

.navbar-link.active .schedule-icon {
  border-color: #007aff;
}

.navbar-link.active .schedule-icon::before,
.navbar-link.active .schedule-icon::after {
  background: #007aff;
}

.navbar-link:hover .schedule-icon {
  border-color: #1d1d1f;
}

.navbar-link:hover .schedule-icon::before,
.navbar-link:hover .schedule-icon::after {
  background: #1d1d1f;
}

/* Analytics Icon (Chart) */
.analytics-icon {
  background: transparent;
  position: relative;
}

.analytics-icon::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 4px;
  height: 6px;
  background: #86868b;
  border-radius: 1px;
}

.analytics-icon::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 6px;
  width: 4px;
  height: 10px;
  background: #86868b;
  border-radius: 1px;
}

.analytics-icon::before {
  content: '';
  position: absolute;
  bottom: 0;
  right: 0;
  width: 4px;
  height: 8px;
  background: #86868b;
  border-radius: 1px;
}

.navbar-link.active .analytics-icon::before,
.navbar-link.active .analytics-icon::after {
  background: #007aff;
}

.navbar-link:hover .analytics-icon::before,
.navbar-link:hover .analytics-icon::after {
  background: #1d1d1f;
}

.nav-text {
  font-weight: 500;
  letter-spacing: -0.1px;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .navbar {
    height: 56px;
  }

  .navbar-content {
    padding: 0 16px;
  }

  .brand-text {
    display: none;
  }

  .navbar-logo {
    width: 28px;
    height: 28px;
  }

  .logo-icon {
    width: 14px;
    height: 14px;
  }

  .nav-text {
    display: none;
  }

  .navbar-link {
    padding: 0 16px;
    border-bottom-width: 2px;
  }

  .nav-icon {
    width: 22px;
    height: 22px;
  }

  .overview-icon, .medications-icon, .schedule-icon, .analytics-icon {
    width: 18px;
    height: 18px;
  }

  .navbar-nav {
    gap: 4px;
  }
}

@media (max-width: 480px) {
  .navbar-content {
    padding: 0 12px;
  }

  .navbar-link {
    padding: 0 12px;
  }

  .navbar-nav {
    gap: 2px;
  }
}

/* Focus states for accessibility */
.navbar-link:focus-visible {
  outline: 2px solid #007aff;
  outline-offset: 2px;
  border-radius: 4px;
}

/* Smooth transitions for all interactive elements */
.navbar-brand,
.navbar-link,
.nav-icon,
.overview-icon,
.medications-icon,
.schedule-icon,
.analytics-icon {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>
