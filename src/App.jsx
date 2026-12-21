import React, { useState } from "react";

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const presets = [20, 50, 100];
const leverages = [3, 5, 10, 20];

export default function App() {
  const [balanceInput, setBalanceInput] = useState("50000");
  const [risk, setRisk] = useState(50);
  const [leverage, setLeverage] = useState(5);
  const [sl, setSl] = useState(5);
  const [move, setMove] = useState(20);
  const [stage, setStage] = useState(8);
  // Объём позиции: "auto" — считается из риска и Stop Loss, "manual" — вводится вручную
  const [posMode, setPosMode] = useState("auto");
  const [posInput, setPosInput] = useState("1000");

  // Баланс: пока пользователь печатает, храним строку (можно стереть поле и ввести заново),
  // а в расчётах используем число не меньше 1.
  const balance = Math.max(1, Number(balanceInput) || 1);

  const target = balance * (stage / 100);

  // Расчёты для линейного USDT-контракта
  const autoPosition = risk / (sl / 100);
  const position =
    posMode === "manual" ? Math.max(1, Number(posInput) || 1) : autoPosition;
  const margin = position / leverage;
  const profit = position * (move / 100);
  const loss = position * (sl / 100);
  const rewardRisk = profit / loss;
  const accountReturn = (profit / balance) * 100;
  const trades = profit > 0 ? Math.ceil(target / profit) : 0;
  const round2 = (v) => Math.round(v * 100) / 100;

  return (
    <div className="app">
      <header className="nav">
        <div className="wrap">
          <a className="logo" href="#top" aria-label="Nadia cryptos">
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <g stroke="#fff" strokeWidth="2" strokeLinecap="round">
                <line x1="6" y1="8" x2="6" y2="30" />
                <line x1="32" y1="10" x2="32" y2="36" />
              </g>
              <rect x="3" y="14" width="6" height="10" rx="1" fill="#fff" />
              <rect x="29" y="16" width="6" height="14" rx="1" fill="#fff" />
              <line
                x1="19"
                y1="3"
                x2="19"
                y2="34"
                stroke="#5b8fd0"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect x="16" y="8" width="6" height="18" rx="1" fill="#5b8fd0" />
            </svg>
            <span className="logo-text">
              Nadia
              <span>cryptos</span>
            </span>
          </a>
          <nav className="nav-links">
            <a href="#params">Калькулятор</a>
            <a className="pill" href="#result">
              Результат
            </a>
          </nav>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="wrap">
          <div className="eyebrow">Nadia Cryptos</div>
          <h1>Risk Calculator</h1>
          <p className="lead">
            Расчёт позиции, риска и потенциальной прибыли для прохождения
            проп-челленджа.
          </p>
          <div className="stats">
            <div className="stat">
              <strong>6</strong>
              <span>параметров</span>
            </div>
            <div className="stat">
              <strong>2</strong>
              <span>этапа</span>
            </div>
            <div className="stat">
              <strong>3</strong>
              <span>уровня риска</span>
            </div>
          </div>
        </div>
      </section>

      <main className="main">
        <div className="wrap">
          <div className="layout">
            <section className="column" id="params">
              <div className="section-head">
                <small>Шаг 1</small>
                <h2>Параметры сделки</h2>
              </div>
              <div className="panel">
                <div className="field">
                  <div className="field-head">
                    <label htmlFor="balance">Баланс счёта</label>
                    <span className="value">{money(balance)}</span>
                  </div>
                  <input
                    id="balance"
                    type="number"
                    inputMode="decimal"
                    min="1"
                    value={balanceInput}
                    onChange={(e) => setBalanceInput(e.target.value)}
                    onBlur={() => setBalanceInput(String(balance))}
                  />
                </div>

                <div className="field">
                  <div className="field-head">
                    <label>Риск на одну торговую идею</label>
                    <span className="value">
                      {money(posMode === "manual" ? loss : risk)}
                    </span>
                  </div>
                  <div className="choices">
                    {presets.map((v) => (
                      <button
                        type="button"
                        key={v}
                        className={`choice ${posMode === "auto" && risk === v ? "active" : ""}`}
                        aria-pressed={posMode === "auto" && risk === v}
                        onClick={() => {
                          setRisk(v);
                          setPosMode("auto");
                        }}
                      >
                        {money(v)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field">
                  <div className="field-head">
                    <label htmlFor="position">Объём позиции (Notional)</label>
                    <span className="value">{money(position)}</span>
                  </div>
                  <input
                    id="position"
                    type="number"
                    inputMode="decimal"
                    min="1"
                    value={
                      posMode === "manual"
                        ? posInput
                        : String(round2(autoPosition))
                    }
                    onChange={(e) => {
                      setPosMode("manual");
                      setPosInput(e.target.value);
                    }}
                    onBlur={() => {
                      if (posMode === "manual") setPosInput(String(position));
                    }}
                  />
                  <p className="hint">
                    {posMode === "manual"
                      ? "Задан вручную. Убыток при SL и риск пересчитаны от этого объёма."
                      : "Считается из риска и Stop Loss. Введите своё значение, чтобы задать объём вручную."}
                  </p>
                  {posMode === "manual" && (
                    <button
                      type="button"
                      className="choice link-choice"
                      onClick={() => setPosMode("auto")}
                    >
                      Вернуть расчёт из риска
                    </button>
                  )}
                </div>

                <div className="field">
                  <div className="field-head">
                    <label>Кредитное плечо</label>
                    <span className="value">{leverage}x</span>
                  </div>
                  <div className="choices">
                    {leverages.map((v) => (
                      <button
                        type="button"
                        key={v}
                        className={`choice ${leverage === v ? "active" : ""}`}
                        aria-pressed={leverage === v}
                        onClick={() => setLeverage(v)}
                      >
                        {v}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field">
                  <div className="field-head">
                    <label htmlFor="sl">Stop Loss</label>
                    <span className="value">{sl}%</span>
                  </div>
                  <input
                    id="sl"
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={sl}
                    onChange={(e) => setSl(Number(e.target.value))}
                  />
                  <div className="range-scale">
                    <span>1%</span>
                    <span>10%</span>
                  </div>
                </div>

                <div className="field">
                  <div className="field-head">
                    <label htmlFor="move">Движение цены в твою сторону</label>
                    <span className="value">+{move}%</span>
                  </div>
                  <input
                    id="move"
                    type="range"
                    min="5"
                    max="50"
                    step="1"
                    value={move}
                    onChange={(e) => setMove(Number(e.target.value))}
                  />
                  <div className="range-scale">
                    <span>5%</span>
                    <span>50%</span>
                  </div>
                </div>

                <div className="field">
                  <div className="field-head">
                    <label>Этап челленджа</label>
                  </div>
                  <div className="choices">
                    <button
                      type="button"
                      className={`choice ${stage === 8 ? "active" : ""}`}
                      aria-pressed={stage === 8}
                      onClick={() => setStage(8)}
                    >
                      Этап 1 · 8%
                    </button>
                    <button
                      type="button"
                      className={`choice ${stage === 5 ? "active" : ""}`}
                      aria-pressed={stage === 5}
                      onClick={() => setStage(5)}
                    >
                      Этап 2 · 5%
                    </button>
                  </div>
                </div>
              </div>

              <div className="summary" aria-live="polite">
                <div className="summary-title">Итого</div>
                <div className="summary-grid">
                  <div>
                    <span>Объём позиции</span>
                    <strong>{money(position)}</strong>
                  </div>
                  <div>
                    <span>Маржа</span>
                    <strong>{money(margin)}</strong>
                  </div>
                  <div>
                    <span>Убыток при SL</span>
                    <strong className="neg">-{money(loss)}</strong>
                  </div>
                  <div>
                    <span>Прибыль</span>
                    <strong className="pos">+{money(profit)}</strong>
                  </div>
                  <div>
                    <span>Доходность счёта</span>
                    <strong className="pos">
                      +{accountReturn.toFixed(2)}%
                    </strong>
                  </div>
                  <div>
                    <span>Сделок до цели</span>
                    <strong>{trades}</strong>
                  </div>
                </div>
              </div>
            </section>

            <section className="column" id="result">
              <div className="section-head">
                <small>Шаг 2</small>
                <h2>Результат расчёта</h2>
              </div>
              <div className="panel">
                <div className="result-main">
                  <div className="result-label">Объём позиции (Notional)</div>
                  <div className="big-number">{money(position)}</div>
                </div>

                <div className="metrics">
                  <div className="metric">
                    <span>Необходимая маржа</span>
                    <strong>{money(margin)}</strong>
                  </div>
                  <div className="metric">
                    <span>Убыток при SL</span>
                    <strong className="negative">-{money(loss)}</strong>
                  </div>
                  <div className="metric">
                    <span>Прибыль при движении цены</span>
                    <strong className="positive">+{money(profit)}</strong>
                  </div>
                  <div className="metric">
                    <span>Доходность счёта</span>
                    <strong className="positive">
                      +{accountReturn.toFixed(2)}%
                    </strong>
                  </div>
                  <div className="metric">
                    <span>Соотношение прибыль/риск</span>
                    <strong>{rewardRisk.toFixed(2)} : 1</strong>
                  </div>
                  <div className="metric">
                    <span>Риск от баланса</span>
                    <strong>{((loss / balance) * 100).toFixed(2)}%</strong>
                  </div>
                </div>

                <div className="target-box">
                  <div className="target-row">
                    <span>Цель этапа ({stage}%)</span>
                    <strong>{money(target)}</strong>
                  </div>
                  <div className="target-row">
                    <span>Прибыль с одной сделки</span>
                    <strong className="positive">{money(profit)}</strong>
                  </div>
                  <div className="result-main">
                    <div className="result-label">
                      Теоретическое количество прибыльных сделок
                    </div>
                    <div className="big-number">{trades}</div>
                    <div className="note-text">
                      При одинаковом результате каждой сделки, без убыточных
                      сделок и расходов.
                    </div>
                  </div>
                </div>

                <div className="note">
                  Расчёт предполагает линейный USDT-контракт. Комиссии,
                  проскальзывание и funding не включены. Плечо влияет на
                  необходимую маржу, но не меняет прибыль и убыток при
                  фиксированном объёме позиции. Фактический результат может
                  отличаться. Ликвидация не является заменой Stop Loss.
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="footer">NADIA CRYPTOS · TRADE WITH A PLAN</footer>
    </div>
  );
}
