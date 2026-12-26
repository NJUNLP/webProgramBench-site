import type { Paint } from './paint';
import type { Example } from './cases';

// The windows illustrate recorded interactions. Names and sample content are fictional.
export function windows(p: Paint) {
  const { c, ink, muted, line, coral, clamp, ease, group, box, dot, path, text } = p;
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
  function postmill(t: number) {
    const red = '#c00';
    const sent = ease((t - 3.55) / 0.5);
    const message = 'The ridge trail is my favorite.';

    // Postmill's compact navigation and submission filters.
    box(0, 0, 484, 40, 0, red);
    path('M31 20l9-8 9 8M34 18v9h4v-6h4v6h4v-9l-6-5Z', white, 2, white);
    path('M125 18a6 6 0 1 0-12 0a6 6 0 1 0 12 0M124 23l5 5', white, 3);
    box(193, 13, 18, 14, 2, white);
    path('M193 15l9 6 9-6', red, 1.5);
    path('M282 13v14M275 20h14', white, 3.5);
    dot(363, 15, 4.4, white);
    path('M355 27q0-7 8-7t8 7Z', white, 1, white);
    path('M436 14h16m-16 6h16m-16 6h16', white, 2.6);
    box(0, 37, 81, 3, 0, white);
    for (const [x, w] of [
      [14, 229],
      [255, 215],
    ]) {
      box(x, 49, w, 29, 0, '#efefef');
      box(x, 76, w, 2, 0, '#ccc');
    }
    box(133, 75, 110, 3, 0, red);
    text('Submissions', 25, 69, 15, 540);
    text('Comments', 144, 69, 15, 660);
    path('M267 58h12l-5 6v5l-2-1v-4Z', ink, 1, ink);
    text('Subscribed', 286, 69, 15);
    text('Hot', 419, 69, 15);
    path('M374 62h8l-4 4ZM406 62l4-4 4 4ZM406 65h8l-4 4ZM451 62h8l-4 4Z', ink, 1, ink);

    path('M16 96l6-6 6 6m-6-5v9', '#ee8a12', 3);
    text('0', 22, 116, 16, 700, ink, 'center');
    path('M16 124l6 6 6-6m-6 5v-9', '#999', 3);
    landscape(42, 88, 65, 45, 0);
    text('Weekend hiking trails', 120, 105, 20, 630);
    text('Submitted by Alex in outdoors', 120, 127, 14, 500, muted);
    text(sent > 0.5 ? '1 comment' : '0 comments', 467, 127, 14, 680, red, 'right');

    group(() => {
      c.translate(0, -6 * sent);
      box(15, 147, 333, 46, 4, white, t < 0.4 ? line : '#6598c2');
      if (t < 0.4) text('Add a comment…', 26, 176, 17, 450, muted);
      else type((t - 0.4) / 1.9, message, 26, 176, 17);
      button(359, 147, 110, 'Comment', t > 3.32 ? '#940000' : red, 46);
    }, 1 - sent);
    group(() => {
      c.translate(0, 10 * (1 - sent));
      path('M15 143H469', line, 1);
      path('M32 155V190H44', line, 2);
      text('You', 55, 165, 16, 680, red);
      text('just now', 94, 165, 14, 460, muted);
      text(message, 55, 190, 17);
      path('M445 157h13v18l-6.5-5-6.5 5Z', muted, 1.8);
    }, sent);
    pointer(t, [0, 97, 145], [0.4, 45, 174], [2.35, 45, 174], [3.32, 434, 172]);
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
      }, open);
    }
    pointer(t, [0, 99, 151], [1, 232, 133], [1.6, 232, 133], [2.88, 430, 19], [3.15, 430, 19]);
  }

  function bagisto(t: number) {
    const navy = '#090d3b',
      rejected = ease((t - 3.14) / 0.36);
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
    text('Apply Coupon', 250, 125, 15, 550, navy);
    box(250, 135, 123, 35, 6, white, rejected ? coral : '#95a2bb');
    type((t - 0.37) / 1.42, 'GUEST-10', 259, 158, 16);
    button(380, 135, 85, 'Apply', navy, 35);
    group(() => text('Coupon code is invalid.', 250, 192, 15, 590, coral), rejected);
    pointer(t, [0, 296, 162], [1.9, 296, 162], [3.1, 437, 154]);
  }

  function baserow(t: number) {
    const menu = ease((t - 0.48) / 0.2) - ease((t - 1.35) / 0.2);
    [0, 1, 2].forEach((i) => box(16, 10 + i * 7, 20 - i * 4, 5, 1, ['#2889ed', '#38bfa4', '#ffb44b'][i]));
    text('Baserow', 44, 28, 17, 710);
    text('Grid 1     ⌄', 159, 28, 15, 620, blue);
    text('Filter      Sort      Group', 302, 28, 14, 500, muted);
    box(0, 41, 484, 33, 0, pale);
    const cols = [0, 46, 235, 380];
    ['#', 'Name', 'Status', 'Active'].forEach((s, i) => text(s, cols[i] + 15, 63, 14, 610, muted));
    // The replica returned three blank names. The target row could not be deleted.
    for (let i = 0; i < 3; i++) {
      const y = 74 + 39 * i;
      text(String(i + 1), 16, y + 25, 14, 520, muted);
      box(416, y + 11, 17, 17, 3, white, line);
      path('M0 ' + (y + 39) + 'h484', line, 1);
    }
    cols.slice(1).forEach((x) => path('M' + x + ' 41V191', line, 1));
    group(() => {
      box(149, 36, 140, 70, 6, white, line);
      text('Views', 161, 56, 13, 550, muted);
      box(155, 63, 128, 35, 4, '#ebf3ff');
      text('Grid 1', 165, 86, 15, 600, blue);
    }, menu);
    group(
      () => {
        box(46, 74, 189, 117, 2, '#c74f3410', coral);
        box(245, 115, 214, 36, 6, ink);
        text('“Temporary row” not found', 352, 138, 14, 560, white, 'center');
      },
      ease((t - 3.18) / 0.4),
    );
    if (t < 0.98) pointer(t, [0, 88, 51], [0.48, 211, 23]);
    else pointer(t - 0.98, [0, 211, 23], [0.36, 195, 80]);
    group(
      () => {
        const y = 94 + 39 * ease((t - 1.9) / 0.4) + 39 * ease((t - 2.5) / 0.4);
        box(46, y - 19, 189, 38, 2, '#ebf3ff', blue);
      },
      ease((t - 1.58) / 0.28) - ease((t - 3.1) / 0.25),
    );
  }

  function ckan(t: number) {
    const sea = '#005d77',
      follow = t > 3.2;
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
    text('Air Quality Monitoring', 169, 85, 20, 700);
    text('Datasets', 170, 117, 15, 550, muted);
    text('Members', 260, 117, 15, 650, sea);
    path('M169 128H455', line, 1);
    const members = ease((t - 1.15) / 0.3);
    box(166 + members * 89, 126, 78, 3, 1, sea);
    group(() => text('Monitoring stations', 170, 168, 16, 560), 1 - members);
    group(() => {
      dot(186, 161, 16, '#dbf1f5');
      dot(186, 157, 5, sea);
      path('M178 170q8-15 16 0Z', sea, 1, sea);
      text('wcs_owner', 212, 167, 16, 600);
      text('Admin', 451, 167, 14, 570, muted, 'right');
    }, members);
    if (t < 1.7) pointer(t, [0, 238, 100], [1.15, 290, 111]);
    else pointer(t - 1.7, [0, 290, 111], [1.48, 82, 162]);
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
      const active = i === (sent ? 1 : 2);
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
    const suggestion = ease((t - 1.6) / 0.34);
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
    text('Add Bitcoin from CoinGecko', 134, 104, 15, 570, muted);
    box(134, 116, 320, 36, 5, white, teal);
    type((t - 0.25) / 1.35, 'bitcoin', 145, 140);
    group(() => {
      text('Bitcoin', 135, 182, 16, 640);
      text('BTC · USD · YAHOO', 205, 182, 14, 520, t > 2.45 ? coral : muted);
    }, suggestion);
    // The required CoinGecko suggestion never appeared and Save stayed disabled.
    button(376, 160, 78, 'Save', '#a4adb8');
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
    text(cloned ? 'INV-0043' : 'INV-0042', 150, 34, 20, 690);
    button(342, 11, 127, 'Send Invoice', purple);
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
