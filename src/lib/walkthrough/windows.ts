import type { Paint } from './paint';
import type { Example } from './cases';

// The windows illustrate recorded interactions. Names and sample content are fictional.
export function windows(p: Paint) {
  const { c, ink, muted, line, coral, clamp, ease, group, box, dot, path, text } = p;
  function postmill(t: number) {
    c.translate(-78, -73);
    const click = ease((t - 3.3) / 0.16) - ease((t - 3.46) / 0.17);
    const sent = ease((t - 3.65) / 0.45);
    // A small landscape thumbnail accompanies the sample post.
    group(() => {
      box(99, 91, 67, 59, 8, '#d9eff8');
      c.clip();
      dot(148, 105, 7, '#f5bb6b');
      path('M89 142L118 105L156 145Z', '#458677', 1, '#458677');
      path('M108 156L141 116L179 152Z', '#246461', 1, '#246461');
      path('M99 136Q124 130 166 143V151H99Z', '#72aba0', 1, '#72aba0');
    });
    text('Weekend hiking trails', 181, 116, 22, 670);
    text('f / outdoors', 181, 140, 15, 560, muted);
    group(() => {
      c.translate(0, -8 * sent);
      const message = 'The ridge trail is my favorite.';
      const typed = message.slice(0, Math.floor(message.length * clamp((t - 0.45) / 1.75)));
      box(99, 167, 442, 51, 8, '#fff', t < 0.45 ? '#ced8e2' : '#6392c9');
      text(typed || 'Add a comment…', 114, 199, 18, 450, typed ? ink : muted);
      if (t > 0.4 && t < 2.45 && (t < 2.22 || t % 1 < 0.6)) {
        const x = 116 + c.measureText(typed).width;
        path('M' + x + ' 181v21', '#245b94', 1.5);
      }
      box(
        420 + click * 2,
        229 + click * 1.5,
        121 - click * 4,
        36 - click * 3,
        8,
        click > 0.4 ? '#9b3729' : coral,
      );
      text('Comment', 480, 253, 16, 620, 'white', 'center');
    }, 1 - sent);
    group(() => {
      c.translate(0, 12 * (1 - sent));
      path('M99 167H541', line, 1);
      dot(122, 217, 22, '#dbeae5');
      dot(122, 211, 7, '#438478');
      path('M109 230Q110 220 122 220T135 230Z', '#438478', 1, '#438478');
      text('You', 158, 207, 17, 670);
      text('just now', 201, 207, 15, 450, muted);
      text('The ridge trail is my favorite.', 158, 234, 18, 460);
      path('M516 199h13v19l-6.5-5-6.5 5Z', muted, 1.8);
    }, sent);
    const move = ease((t - 2.22) / 1.04);
    group(
      () => {
        c.translate(150 + 355 * move, 192 + 58 * move + 5 * click);
        c.rotate(-0.16);
        path('M0 0L2 31L10 24L16 37L23 34L17 21L28 21Z', '#fff', 2.2, ink);
      },
      1 - ease((t - 3.65) / 0.32) - ease((t - 0.28) / 0.2) + ease((t - 2.12) / 0.24),
    );
  }

  const white = '#fff',
    blue = '#2267c8',
    teal = '#0a9188',
    pale = '#f4f6fa';
  function button(x: number, y: number, width: number, label: string, color = blue, h = 30) {
    box(x, y, width, h, 5, color);
    text(label, x + width / 2, y + h / 2 + 5, 14, 640, white, 'center');
  }
  function type(t: number, s: string, x: number, y: number, size = 16) {
    const part = s.slice(0, Math.floor(s.length * clamp(t)));
    text(part, x, y, size, 500);
    if (t < 1.15) box(x + c.measureText(part).width + 2, y - size + 2, 1.6, size, 0, blue);
  }
  function pointer(t: number, ...points: [number, number, number][]) {
    let [, x, y] = points[0];
    for (let i = 1; i < points.length; i++) {
      const [start] = points[i - 1],
        [end, a, b] = points[i];
      const q = ease((t - start) / (end - start));
      x += (a - x) * q;
      y += (b - y) * q;
    }
    const click = t - points[points.length - 1][0];
    group(
      () => {
        c.translate(x, y);
        if (click >= 0)
          group(
            () => {
              c.beginPath();
              c.arc(0, 0, 5 + click * 55, 0, Math.PI * 2);
              c.strokeStyle = blue;
              c.lineWidth = 2;
              c.stroke();
            },
            1 - click * 3,
          );
        const scale = 1 - 0.18 * Math.sin(Math.PI * clamp(click / 0.32));
        c.scale(scale, scale);
        path('M0 0L-1 27L6 21L11 32L17 29L11 18L22 18Z', white, 2, ink);
      },
      1 - ease((click - 0.2) / 0.38),
    );
  }

  function landscape(x: number, y: number, w: number, h: number, index: number) {
    const [sky, light, back, front, water] = [
      ['#8ccae5', '#fff4bb', '#598c98', '#23505b', '#5faab3'],
      ['#fbac77', '#fff0bb', '#d87958', '#863e50', '#ed9262'],
      ['#c4d0ef', '#fff0cf', '#8583bb', '#474b81', '#9096c3'],
    ][index];
    group(() => {
      c.translate(x, y);
      c.scale(w / 240, h / 150);
      const grad = c.createLinearGradient(0, 0, 0, 115);
      grad.addColorStop(0, sky);
      grad.addColorStop(1, light);
      c.fillStyle = grad;
      c.fillRect(0, 0, 240, 150);
      if (index === 0) {
        dot(61, 42, 22, light);
        path('M0 100 Q50 10 132 95T240 65V150H0Z', back, 1, back);
        path('M0 120 Q143 46 240 99V150H0Z', water, 1, water);
        for (const [x, y] of [
          [37, 146],
          [95, 133],
          [149, 124],
          [197, 147],
        ]) {
          group(() => {
            c.translate(x, y);
            path('M0-86L-18-53H-10L-27-25H-15L-35 0H35L15-25H27L10-53H18Z', front, 1, front);
          });
        }
        return;
      }
      if (index === 2) {
        dot(167, 46, 26, light);
        dot(177, 40, 22, '#cbd2ee');
        box(0, 90, 240, 60, 0, back);
        for (const [x, y, w] of [
          [0, 52, 44],
          [38, 81, 24],
          [61, 26, 46],
          [106, 61, 16],
          [121, 108, 52],
          [173, 82, 31],
          [203, 48, 37],
        ]) {
          box(x, y, w, 150 - y, 0, front);
          for (let j = x + 6; j < x + w - 5; j += 12)
            for (let k = y + 8; k < 137; k += 16) box(j, k, 5, 8, 1, (k + j) % 3 === 0 ? light : water);
        }
        return;
      }
      dot(159, 60, 25, light);
      path('M0 85L37 68L69 84L126 47L203 98L240 75V150H0Z', back, 1, back);
      path('M95 68L126 47L146 61L132 58L127 63L120 60Z', white, 1, white);
      box(0, 104, 240, 46, 0, water);
      path('M130 110H186M141 116H167M159 123H182M144 129H158', light, 2);
      path(
        'M0 53L44 86L85 100L104 111L0 128ZM240 65L219 78L209 95L175 103L240 108ZM240 120Q187 126 165 150H240ZM0 135L112 150H0Z',
        front,
        1,
        front,
      );
    });
  }
  function immich(t: number) {
    const open = ease((t - 1) / 0.55),
      liked = ease((t - 3.15) / 0.24);
    group(() => {
      c.translate(25, 23);
      ['#ec4046', '#ec6d32', '#ffc133', '#48ae59', '#2f75d7', '#743cc7'].forEach((color) => {
        c.rotate(Math.PI / 3);
        box(-5, -16, 10, 16, 5, color);
      });
    });
    text('immich', 48, 30, 20, 710, '#3856c6');
    box(148, 8, 316, 31, 16, pale);
    text('Search your photos', 165, 29, 14, 480, muted);
    text('Photos', 18, 69, 17, 700);
    text('Saturday, June 1', 466, 69, 14, 500, muted, 'right');
    for (let i = 0; i < 3; i++) landscape(17 + i * 152, 83, 146, 109, i);
    if (open > 0) {
      group(() => box(0, 0, 484, 210, 0, '#131621'), open);
      landscape(169 - 62 * open, 83 - 47 * open, 146 + 124 * open, 109 + 60 * open, 1);
      group(() => {
        path(
          'M31 16H11L19 8M11 16L19 24M353 8V24M345 17L353 25L361 17M398 17a8 8 0 1 1-16 0a8 8 0 1 1 16 0M390 13v1M390 17v4',
          white,
          2,
        );
        group(() => {
          c.translate(430, 17);
          const k = 1 + Math.sin(liked * Math.PI) * 0.36;
          c.scale(k, k);
          path(
            'M0 9C-22-4-7-14 0-6C7-14 22-4 0 9Z',
            liked ? '#ff7186' : white,
            2,
            liked ? '#ff7186' : undefined,
          );
        });
        [11, 17, 23].forEach((y) => dot(466, y, 1.8, white));
        path('M28 104l-8 8 8 8M456 104l8 8-8 8', white, 2);
        group(() => {
          box(284, 42, 188, 37, 8, white);
          text('Added to favorites', 378, 66, 16, 600, ink, 'center');
        }, liked);
      }, open);
    }
    pointer(t, [0, 99, 151], [1, 232, 133], [1.6, 232, 133], [2.88, 430, 19], [3.15, 430, 19]);
  }

  function bagisto(t: number) {
    const navy = '#090d3b',
      applied = ease((t - 3.14) / 0.36);
    path('M17 15L26 29L37 10', '#ffad18', 5);
    path('M25 12L29 18L36 8', navy, 3);
    text('Velocity', 45, 27, 18, 760, navy);
    text('Cart', 465, 27, 15, 620, navy, 'right');
    path('M0 39H484M232 53V194', line, 1);
    box(15, 61, 78, 82, 9, '#f4efe6');
    path('M37 99V93a17 17 0 0 1 34 0V99', '#8a5636', 4);
    path('M30 94H78L81 131H27Z', '#b97950', 1, '#b97950');
    path('M30 95L53 112L78 95', '#eab885', 2);
    dot(54, 112, 3, '#ffe1ac');
    text('Studio tote', 103, 84, 17, 660, navy);
    text('$189.99', 103, 109, 17, 530, navy);
    box(104, 120, 83, 26, 13, white, line);
    text('−    1    +', 145, 139, 15, 600, navy, 'center');
    text('Continue shopping', 17, 180, 14, 530, navy);
    text('Cart Summary', 250, 68, 19, 680, navy);
    text('Subtotal', 250, 100, 15, 490);
    text('$189.99', 465, 100, 15, 620, navy, 'right');
    group(() => {
      text('Apply Coupon', 250, 131, 15, 550, navy);
      box(250, 143, 123, 39, 6, white, '#95a2bb');
      type((t - 0.37) / 1.42, 'GUEST-10', 259, 168, 16);
      button(380, 143, 85, 'Apply', navy, 39);
    }, 1 - applied);
    group(() => {
      text('Discount', 250, 126, 15, 560, coral);
      text('−$10.00', 465, 126, 15, 640, coral, 'right');
      text('Coupon Applied', 250, 152, 14, 570);
      box(374, 134, 92, 24, 12, '#def6ec');
      text('GUEST-10', 420, 151, 14, 660, '#057859', 'center');
      path('M250 166H465', line, 1);
      text('Grand Total', 250, 190, 16, 670);
      text('$179.99', 465, 190, 17, 730, navy, 'right');
    }, applied);
    pointer(t, [0, 296, 162], [1.9, 296, 162], [3.1, 437, 163]);
  }

  function baserow(t: number) {
    const menu = ease((t - 1) / 0.22),
      removed = ease((t - 3) / 0.48);
    [0, 1, 2].forEach((i) => box(16, 10 + i * 7, 20 - i * 4, 5, 1, ['#2889ed', '#38bfa4', '#ffb44b'][i]));
    text('Baserow', 44, 28, 17, 710);
    text('Grid 1     ⌄', 159, 28, 15, 620, blue);
    text('Filter      Sort      Group', 302, 28, 14, 500, muted);
    box(0, 41, 484, 33, 0, pale);
    const cols = [0, 46, 235, 380];
    ['#', 'Name', 'Status', 'Active'].forEach((s, i) => text(s, cols[i] + 15, 63, 14, 610, muted));
    const selected = t > 0.68 && t < 3.05;
    const rows = ['Design notes', 'Temporary row', 'Roadmap'];
    rows.forEach((s, i) =>
      group(
        () => {
          const y = 74 + 39 * i - (i === 2 ? 39 * removed : 0);
          if (i === 1 && selected) box(0, y, 484, 39, 0, '#ebf3ff');
          text(String(i === 2 && removed === 1 ? 2 : i + 1), 16, y + 25, 14, 520, muted);
          text(s, 61, y + 25, 16, 530);
          box(249, y + 7, 93, 25, 13, ['#def4ee', '#fff0d2', '#e4e9ff'][i]);
          text(
            ['Ready', 'Draft', 'Review'][i],
            295,
            y + 25,
            14,
            600,
            ['#056857', '#885013', '#3e4c99'][i],
            'center',
          );
          box(416, y + 11, 17, 17, 3, i !== 1 ? blue : white, i !== 1 ? blue : line);
          if (i !== 1) path('M420 ' + (y + 19) + 'l3 4 6-7', white);
          path('M0 ' + (y + 39) + 'h484', line, 1);
        },
        i === 1 ? 1 - removed : 1,
      ),
    );
    cols.slice(1).forEach((x) => path('M' + x + ' 41V' + (191 - 39 * removed), line, 1));
    group(
      () => {
        box(173, 72, 156, 112, 7, white, '#c8d4e2');
        text('Edit row', 189, 98, 15, 520);
        text('Duplicate row', 189, 131, 15, 520);
        if (t > 2.4) box(179, 144, 144, 33, 5, '#fff2ed');
        text('Delete row', 189, 166, 15, 620, coral);
      },
      menu * (1 - removed),
    );
    group(() => button(283, 164, 183, 'Restore deleted row'), removed);
    pointer(t, [0, 316, 94], [1, 156, 131], [1.35, 156, 131], [2.94, 254, 160]);
  }
  function ckan(t: number) {
    const sea = '#005d77',
      follow = t > 1.22 && t < 3.3;
    box(0, 0, 484, 210, 0, '#f3f4f5');
    box(0, 0, 484, 43, 0, sea);
    box(15, 11, 22, 22, 3, white);
    path('M17 13L35 31M35 12L18 31', sea, 2);
    text('ckan', 43, 30, 23, 620, white);
    text('Datasets     Organizations     Groups', 115, 27, 14, 560, white);
    box(384, 9, 85, 25, 3, white);
    text('Search', 394, 27, 13, 450, muted);
    box(13, 55, 130, 143, 3, white, line);
    box(154, 55, 316, 143, 3, white, line);
    text('Followers', 27, 84, 15, 550, muted);
    text(follow ? '1' : '0', 27, 120, 30, 660);
    button(25, 145, 106, follow ? '− Unfollow' : '+ Follow', follow ? '#bd3928' : '#317133');
    text('Air Quality Monitoring', 169, 86, 20, 700);
    text('Data and Resources', 169, 119, 16, 630, sea);
    path('M169 130H455', line, 1);
    box(169, 144, 42, 30, 4, '#e8973f');
    text('CSV', 190, 164, 14, 690, white, 'center');
    text('Stations.csv', 222, 164, 15, 540);
    button(367, 144, 87, 'Explore', sea);
    pointer(t, [0, 238, 100], [1.18, 80, 160], [1.64, 80, 160], [2.25, 110, 123], [3.23, 82, 162]);
  }

  function freescout(t: number) {
    const sent = ease((t - 3.17) / 0.4),
      sky = '#0075bd';
    box(0, 0, 484, 36, 0, sky);
    path('M14 10H39V27H14ZM14 10L26 20L39 10', white, 2);
    text('Mailbox    ⌄', 52, 24, 16, 640, white);
    text('Manage', 177, 24, 15, 510, white);
    dot(459, 18, 11, white);
    text('S', 459, 23, 13, 700, sky, 'center');
    box(0, 36, 126, 174, 0, '#f5f9fc');
    text('Support', 14, 63, 16, 710);
    ['Unassigned', 'Mine', 'Drafts', 'Assigned'].forEach((s, i) => {
      const active = i === (sent ? 0 : 2);
      if (active) box(6, 74 + i * 30, 114, 28, 14, '#dceefb');
      text(s, 14, 94 + i * 30, 15, active ? 660 : 490, active ? sky : muted);
    });
    text('Delivery question', 144, 68, 19, 680);
    group(() => {
      text('To     pat@example.org', 144, 97, 15, 510, muted);
      path('M144 108H465', line, 1);
      type((t - 0.2) / 1.8, 'Your parcel ships today.', 144, 138);
      text('Assign to   Anyone', 144, 183, 14, 510, muted);
      button(374, 162, 91, 'Send', sky);
    }, 1 - sent);
    group(() => {
      c.translate(0, 10 * (1 - sent));
      dot(162, 116, 19, '#e2eaf1');
      text('AD', 162, 121, 14, 700, muted, 'center');
      text('You', 190, 112, 16, 650, sky);
      text('just now', 234, 112, 14, 450, muted);
      text('Your parcel ships today.', 190, 139, 16, 500);
      box(318, 8, 119, 21, 3, '#def4df');
      text('Sent', 378, 23, 14, 640, '#257041', 'center');
    }, sent);
    pointer(t, [0, 166, 146], [1.98, 166, 146], [3.15, 431, 178]);
  }

  function ghostfolio(t: number) {
    const saved = ease((t - 3.22) / 0.32);
    path('M15 29V18a10 10 0 0 1 20 0V29l-5-3-5 3-5-3Z', ink, 1.5, ink);
    dot(22, 18, 1.6, white);
    dot(29, 18, 1.6, white);
    text('Ghostfolio', 43, 26, 18, 730);
    text('Overview      Portfolio      Accounts', 213, 26, 15, 550, muted);
    path('M0 39H484', line, 1);
    box(0, 40, 117, 170, 0, pale);
    ['Holdings', 'Summary', 'Watchlist', 'Markets'].forEach((s, i) => {
      if (i === 2) box(6, 121, 106, 31, 6, '#e0f5f4');
      text(s, 17, 75 + 34 * i, 15, i === 2 ? 710 : 500, i === 2 ? '#08736b' : muted);
    });
    text('Watchlist', 134, 73, 21, 690);
    group(() => {
      text('Add asset to watchlist', 134, 104, 15, 570, muted);
      box(134, 116, 320, 36, 5, white, teal);
      type((t - 0.25) / 1.15, 'GROW', 145, 140);
      group(
        () => {
          text('GROW   ·   USD', 146, 180, 15, 610);
          button(376, 160, 78, 'Save', '#04786f');
        },
        ease((t - 1.1) / 0.4),
      );
    }, 1 - saved);
    group(() => {
      text('Symbol', 134, 110, 14, 570, muted);
      text('Last price', 289, 110, 14, 570, muted, 'right');
      text('Change', 456, 110, 14, 570, muted, 'right');
      path('M134 122H456M134 169H456', line, 1);
      text('GROW', 134, 151, 16, 680);
      text('$24.50', 289, 151, 16, 540, ink, 'right');
      path('M302 155l15-8 8 4 12-14 10 7 20-10', teal, 2.5);
      text('+2.14%', 456, 151, 16, 640, '#068379', 'right');
    }, saved);
    pointer(t, [0, 191, 136], [1.46, 191, 136], [2.14, 211, 176], [2.41, 211, 176], [3.17, 422, 175]);
  }

  function invoiceshelf(t: number) {
    const purple = '#5144de',
      navy = '#1f1b46',
      confirm = ease((t - 1.32) / 0.3),
      cloned = ease((t - 3.21) / 0.46);
    box(0, 0, 484, 210, 0, '#f5f5fc');
    box(0, 0, 133, 210, 0, navy);
    box(10, 13, 20, 20, 4, purple);
    path('M15 19h10M15 23h10M15 27h6', white, 1.6);
    text('InvoiceShelf', 37, 29, 14, 690, white);
    ['Dashboard', 'Customers', 'Estimates', 'Invoices', 'Payments'].forEach((s, i) => {
      if (i === 3) box(7, 139, 119, 29, 5, '#433d71');
      text(s, 16, 68 + 30 * i, 15, 540, i === 3 ? white : '#d3d3e4');
    });
    text(cloned ? 'Edit Invoice' : 'INV-0042', 150, 34, 20, 690);
    button(342, 11, 127, cloned ? 'Save Invoice' : 'Send Invoice', purple);
    box(150, 54, 319, 140, 6, white, line);
    text('Northwind Supply', 163, 82, 16, 700, purple);
    text(cloned ? 'INV-0043' : 'INV-0042', 455, 82, 15, 580, ink, 'right');
    path('M163 97H455M163 148H455', line, 1);
    text('Consulting services', 163, 128, 15, 540);
    text('$100.00', 455, 128, 15, 550, ink, 'right');
    text('Total', 163, 177, 16, 680);
    text('$100.00', 455, 177, 16, 690, ink, 'right');
    group(() => {
      box(283, 12, 41, 28, 5, white, line);
      [295, 303, 311].forEach((x) => dot(x, 26, 2, muted));
      box(226, 43, 177, 86, 6, white, line);
      text('Print', 240, 72, 15, 520);
      box(231, 86, 167, 36, 4, '#efedff');
      text('Clone Invoice', 240, 110, 16, 600, purple);
    }, 1 - confirm);
    group(
      () => {
        box(0, 0, 484, 210, 0, '#1a193057');
        box(134, 49, 242, 112, 10, white);
        text('Are you sure?', 155, 85, 19, 670);
        text('Cancel', 218, 135, 15, 520, muted);
        button(283, 114, 73, 'Ok', purple);
      },
      confirm * (1 - cloned),
    );
    pointer(t, [0, 310, 30], [1.26, 320, 106], [2.03, 320, 106], [3.15, 327, 133]);
  }
  function redmine(t: number) {
    const header = '#35749e',
      opened = ease((t - 1.04) / 0.32),
      watching = t >= 3.15;
    box(0, 0, 484, 42, 0, header);
    text('Redmine', 15, 29, 21, 680, white);
    text('My page     Projects     Help', 267, 27, 14, 540, white);
    box(0, 42, 484, 30, 0, '#e5eff9');
    box(106, 45, 75, 27, 3, white);
    text('Overview', 15, 63, 14, 580, header);
    text('Issues', 120, 63, 14, 680, ink);
    text('Activity      Roadmap', 200, 63, 14, 560, header);
    group(() => {
      text('Issues', 16, 103, 18, 680);
      text('#', 22, 131, 14, 620, muted);
      text('Subject', 91, 131, 14, 620, muted);
      ['Time entry verification', 'Check permissions'].forEach((s, i) => {
        box(14, 139 + 31 * i, 456, 30, 0, i ? pale : '#fff5d0');
        text(String(35 + i), 22, 160 + 31 * i, 15, 550);
        text(s, 91, 160 + 31 * i, 15, 590, header);
      });
    }, 1 - opened);
    group(() => {
      text('Bug #35', 14, 100, 18, 700);
      text('Edit     Log time', 239, 99, 14, 530, header);
      path(
        'M373 82l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
        '#d5971d',
        1.5,
        watching ? '#f8c347' : undefined,
      );
      text(watching ? 'Unwatch' : 'Watch', 389, 98, 15, 610, header);
      box(14, 113, 456, 84, 2, '#fff9dc', '#ede7c5');
      box(26, 126, 31, 31, 4, '#e87714');
      text('RA', 41, 147, 14, 700, white, 'center');
      text('Time entry verification', 69, 148, 18, 660);
      text('Status:', 27, 181, 14, 620);
      text('New', 92, 181, 14, 470);
      text('Priority:', 241, 181, 14, 620);
      text('Normal', 310, 181, 14, 470);
    }, opened);
    pointer(t, [0, 328, 97], [1, 175, 155], [1.45, 175, 155], [3.1, 413, 96]);
  }

  function vikunja(t: number) {
    const add = ease((t - 0.8) / 0.2),
      done = ease((t - 3.26) / 0.3),
      accent = '#1967ef';
    box(0, 0, 484, 210, 0, '#f2f3f5');
    dot(23, 23, 14, accent);
    path('M19 34L16 13L22 18L27 13L30 24L26 26L27 34Z', white, 1, white);
    text('Vikunja', 44, 29, 19, 680);
    text('Project Orion', 460, 28, 16, 550, ink, 'right');
    box(14, 47, 231, 29, 4, white);
    text('List      Table     Gantt', 23, 67, 14, 560, accent);
    button(170, 47, 75, 'Kanban', accent, 29);
    ['To-Do', 'Doing', 'Done'].forEach((name, i) => {
      const x = 15 + 155 * i;
      text(name, x, 105, 16, 650);
      [125, 131, 137].forEach((offset) => dot(x + offset, 99, 1.7, muted));
      const y = i === 0 ? 119 : 166;
      if (i !== 0) {
        box(x, 116, 143, 43, 5, white, line);
        box(x + 9, 124, 42, 6, 3, i === 1 ? '#efb760' : '#50ba9c');
        text(i === 1 ? 'Review PR' : 'Plan sprint', x + 9, 150, 15, 510);
      }
      if (i !== 0 || !add) text('+  Add a task', x + 6, y + 19, 14, 550, muted);
    });
    group(
      () => {
        box(15, 116, 143, 43, 5, white, accent);
        type((t - 1.02) / 1.85, 'Ship update', 24, 144);
        group(() => text('↵', 135, 144, 18, 660, accent), ease((t - 2.78) / 0.29));
      },
      add * (1 - done),
    );
    group(() => {
      box(15, 116, 143, 43, 5, white, line);
      text('Ship update', 24, 143, 16, 560);
      text('+  Add a task', 21, 185, 14, 550, muted);
    }, done);
    pointer(t, [0, 216, 62], [0.75, 74, 133]);
  }
  return {
    postmill,
    immich,
    bagisto,
    baserow,
    ckan,
    freescout,
    ghostfolio,
    invoiceshelf,
    redmine,
    vikunja,
  } satisfies Record<Example['slug'], (t: number) => void>;
}
