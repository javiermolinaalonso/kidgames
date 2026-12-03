/* ==========================================================================
   ColeJuegos · Motor de juego tipo Monedas
   Para juegos de pago con dinero exacto
   ========================================================================== */

/**
 * CoinsEngine - Motor para juegos de tipo coins.
 * Gestiona la selección de monedas y billetes para pagar cantidades exactas.
 */
class CoinsEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
    this.coins = [];
  }

  /**
   * Calcula el total de monedas en la cartera.
   * @returns {number} Suma total
   */
  coinTotal() {
    return this.coins.reduce((sum, value) => sum + value, 0);
  }

  /**
   * Renderiza el contenido de la cartera.
   */
  renderWallet() {
    const wallet = document.getElementById('wallet');
    const total = document.getElementById('wallet-total');
    if (!wallet || !total) return;
    if (!this.coins.length) {
      wallet.innerHTML = '<span class="wallet-empty">Tu cartera está vacía</span>';
    } else {
      wallet.innerHTML = this.coins.map((value, index) => value === 5 ? `
        <button class="bill bill--5 bill--wallet" type="button" data-remove-coin="${index}" aria-label="Quitar billete de 5 euros">
          <span>5</span><small>€</small>
        </button>` : `
        <button class="coin coin--${value} coin--wallet" type="button" data-remove-coin="${index}" aria-label="Quitar moneda de ${value} euros">
          <span>${value}</span><small>€</small>
        </button>`).join('');
      wallet.querySelectorAll('[data-remove-coin]').forEach(button => {
        button.addEventListener('click', () => {
          if (this.locked) return;
          this.coins.splice(Number(button.dataset.removeCoin), 1);
          Cole.sfx('click');
          this.renderWallet();
        });
      });
    }
    total.textContent = `${this.coinTotal()} €`;
  }

  /**
   * Renderiza una ronda de monedas.
   */
  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.coins = [];
    this.attemptsThisRound = 0;
    this.locked = false;
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];

    this.mountRound(this.roundShell({
      prompt: `${round.emoji} ${round.article || ''} ${round.item} cuesta <span class="price-tag">${round.price} €</span>`,
      say: round.say,
      body: `<p class="round-hint">Paga con el dinero justo. Toca una moneda o el billete para añadirlo y tócalo en la cartera para quitarlo.</p>
        <div class="coin-tray" id="coin-tray">
          ${[1, 2].map(value => `<button class="coin coin--${value}" type="button" data-coin="${value}" aria-label="Añadir moneda de ${value} euros"><span>${value}</span><small>€</small></button>`).join('')}
          <button class="bill bill--5" type="button" data-coin="5" aria-label="Añadir billete de 5 euros">
            <span>5</span><small>€</small>
          </button>
        </div>
        <div class="wallet" id="wallet" aria-live="polite"><span class="wallet-empty">Tu cartera está vacía</span></div>
        <div class="wallet-total" aria-live="polite">Total: <strong id="wallet-total">0 €</strong></div>
        <div class="round-actions">
          <button class="btn btn-ghost" type="button" id="reset-coins">Vaciar cartera</button>
          <button class="btn btn-primary" type="button" id="pay">Pagar <span aria-hidden="true">💶</span></button>
        </div>`
    }), { say: round.say });

    this.stage().querySelectorAll('[data-coin]').forEach(button => {
      button.addEventListener('click', () => {
        if (this.locked) return;
        if (this.coins.length >= 12) return;
        this.coins.push(Number(button.dataset.coin));
        Cole.sfx('click');
        this.renderWallet();
      });
    });
    document.getElementById('reset-coins').addEventListener('click', () => {
      if (this.locked) return;
      this.coins = [];
      Cole.sfx('click');
      this.renderWallet();
      document.getElementById('feedback-slot').innerHTML = '';
    });
    document.getElementById('pay').addEventListener('click', () => this.payCoins(round));
    this.renderWallet();
  }

  /**
   * Procesa el pago y verifica si es correcto.
   */
  payCoins(round) {
    if (this.locked) return;
    const total = this.coinTotal();
    if (total === round.price) {
      this.completeRound(round.explanation);
      this.stage().querySelectorAll('[data-coin], #pay, #reset-coins').forEach(btn => { btn.disabled = true; });
      return;
    }
    this.registerMistake();
    const difference = Math.abs(round.price - total);
    const message = total < round.price
      ? `Te faltan ${difference} €. Añade más monedas.`
      : `Te sobran ${difference} €. Quita alguna moneda.`;
    this.showHint(message, message);
  }
}

registerEngine('coins', CoinsEngine);
