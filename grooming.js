
      const petPhotoPool = [
        'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=300&q=80',
        'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=300&q=80',
        'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=300&q=80',
        'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=300&q=80',
        'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=300&q=80',
        'https://images.unsplash.com/photo-1511044568932-338cba0ad803?auto=format&fit=crop&w=300&q=80',
        'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=300&q=80',
        'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=300&q=80'
      ];

      const petNames = ['Thor', 'Luna', 'Max', 'Sasha', 'Nina', 'Coco'];

      document.querySelectorAll('.pet-photo').forEach((img, index) => {
        const petName = petNames[index] || 'Pet';
        const nameCode = [...petName].reduce((total, char) => total + char.charCodeAt(0), 0);
        const photoIndex = nameCode % petPhotoPool.length;

        img.src = petPhotoPool[photoIndex];
        img.alt = petName;
      });

      const bookingsTable = document.querySelector('#groomingBookings') || document.querySelector('.table-shell tbody');
      const statValues = document.querySelectorAll('.stats-grid .stat-card strong');
      const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
      const formatDate = value => {
        const parts = String(value || '').slice(0, 10).split('-');
        return parts.length === 3 ? parts.reverse().join('/') : String(value || '—');
      };
      const statusClass = status => {
        if (status === 'Concluído') return 'completed';
        if (status === 'Cancelado') return 'cancelled';
        return 'pending';
      };

      async function loadCustomerBookings() {
        if (!bookingsTable) return;
        const title = document.querySelector('.table-toolbar h2');
        if (title) title.textContent = 'Meus agendamentos';
        bookingsTable.innerHTML = '<tr><td colspan="6">Carregando seus agendamentos...</td></tr>';
        try {
          await petApi('/api/auth/me');
          const { bookings = [] } = await petApi('/api/bookings');
          const counts = {
            pending: bookings.filter(booking => ['Pendente', 'Confirmado', 'Em atendimento'].includes(booking.status)).length,
            completed: bookings.filter(booking => booking.status === 'Concluído').length,
            cancelled: bookings.filter(booking => booking.status === 'Cancelado').length
          };
          [bookings.length, counts.pending, counts.completed, counts.cancelled].forEach((value, index) => {
            if (statValues[index]) statValues[index].textContent = value;
          });
          bookingsTable.innerHTML = bookings.length ? bookings.map(booking => `
            <tr>
              <td><div class="pet-name"><span>${escapeHtml(booking.petName)}</span></div></td>
              <td>${escapeHtml(booking.service)}</td>
              <td>${escapeHtml(formatDate(booking.date))}</td>
              <td>${escapeHtml(String(booking.time || '').slice(0, 5))}</td>
              <td><span class="status-badge ${statusClass(booking.status)}">${escapeHtml(booking.status)}</span><div class="status-meta">Agendamento do seu perfil</div></td>
              <td>${escapeHtml(booking.notes || 'Sem observações.')}</td>
            </tr>`).join('') : '<tr><td colspan="6">Você ainda não possui agendamentos.</td></tr>';
        } catch (error) {
          [0, 0, 0, 0].forEach((value, index) => { if (statValues[index]) statValues[index].textContent = value; });
          bookingsTable.innerHTML = `<tr><td colspan="6">Entre na sua conta para visualizar seus agendamentos. <a href="login.html">Entrar</a></td></tr>`;
        }
      }

      loadCustomerBookings();
