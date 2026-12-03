/* ==========================================================================
   ColeJuegos · Mini Framework de Tests
   Framework propio sin dependencias externas para tests en navegador
   ========================================================================== */

const TestFramework = (() => {
  const suites = [];
  let currentSuite = null;
  let results = {
    passed: 0,
    failed: 0,
    total: 0,
    suites: []
  };

  /**
   * Agrupa tests bajo un nombre descriptivo.
   * @param {string} name - Nombre del grupo de tests
   * @param {Function} fn - Función que contiene los tests
   */
  function describe(name, fn) {
    const suite = {
      name,
      tests: [],
      passed: 0,
      failed: 0
    };
    suites.push(suite);
    currentSuite = suite;
    try {
      fn();
    } catch (error) {
      suite.error = error.message;
    }
    currentSuite = null;
  }

  /**
   * Define un test individual.
   * @param {string} name - Descripción del test
   * @param {Function} fn - Función del test
   */
  function it(name, fn) {
    if (!currentSuite) {
      throw new Error('it() debe usarse dentro de describe()');
    }
    currentSuite.tests.push({ name, fn });
  }

  /**
   * Crea un objeto de expectativa para assertions.
   * @param {*} actual - Valor a verificar
   * @returns {Object} Objeto con métodos de assertion
   */
  function expect(actual) {
    return {
      toBe(expected) {
        if (actual !== expected) {
          throw new Error(`Esperado: ${JSON.stringify(expected)}, Recibido: ${JSON.stringify(actual)}`);
        }
      },
      toEqual(expected) {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
          throw new Error(`Esperado: ${JSON.stringify(expected)}, Recibido: ${JSON.stringify(actual)}`);
        }
      },
      toBeDefined() {
        if (actual === undefined) {
          throw new Error('Se esperaba un valor definido, pero se recibió undefined');
        }
      },
      toBeUndefined() {
        if (actual !== undefined) {
          throw new Error(`Se esperaba undefined, pero se recibió: ${JSON.stringify(actual)}`);
        }
      },
      toBeNull() {
        if (actual !== null) {
          throw new Error(`Se esperaba null, pero se recibió: ${JSON.stringify(actual)}`);
        }
      },
      toBeTruthy() {
        if (!actual) {
          throw new Error(`Se esperaba un valor truthy, pero se recibió: ${JSON.stringify(actual)}`);
        }
      },
      toBeFalsy() {
        if (actual) {
          throw new Error(`Se esperaba un valor falsy, pero se recibió: ${JSON.stringify(actual)}`);
        }
      },
      toBeGreaterThan(expected) {
        if (!(actual > expected)) {
          throw new Error(`Se esperaba ${actual} > ${expected}`);
        }
      },
      toBeGreaterThanOrEqual(expected) {
        if (!(actual >= expected)) {
          throw new Error(`Se esperaba ${actual} >= ${expected}`);
        }
      },
      toBeLessThan(expected) {
        if (!(actual < expected)) {
          throw new Error(`Se esperaba ${actual} < ${expected}`);
        }
      },
      toBeLessThanOrEqual(expected) {
        if (!(actual <= expected)) {
          throw new Error(`Se esperaba ${actual} <= ${expected}`);
        }
      },
      toContain(expected) {
        if (Array.isArray(actual)) {
          if (!actual.includes(expected)) {
            throw new Error(`Se esperaba que el array contuviera: ${JSON.stringify(expected)}`);
          }
        } else if (typeof actual === 'string') {
          if (!actual.includes(expected)) {
            throw new Error(`Se esperaba que "${actual}" contuviera: "${expected}"`);
          }
        } else {
          throw new Error('toContain solo funciona con arrays y strings');
        }
      },
      toHaveLength(expected) {
        if (actual.length !== expected) {
          throw new Error(`Se esperaba longitud ${expected}, pero se recibió ${actual.length}`);
        }
      },
      toMatch(pattern) {
        if (!pattern.test(actual)) {
          throw new Error(`"${actual}" no coincide con el patrón ${pattern}`);
        }
      },
      toThrow() {
        if (typeof actual !== 'function') {
          throw new Error('toThrow requiere una función');
        }
        let threw = false;
        try {
          actual();
        } catch (e) {
          threw = true;
        }
        if (!threw) {
          throw new Error('Se esperaba que la función lanzara un error');
        }
      },
      toBeInstanceOf(expected) {
        if (!(actual instanceof expected)) {
          throw new Error(`Se esperaba instancia de ${expected.name}`);
        }
      },
      toHaveProperty(property, value) {
        if (!(property in actual)) {
          throw new Error(`Se esperaba la propiedad "${property}"`);
        }
        if (value !== undefined && actual[property] !== value) {
          throw new Error(`Se esperaba ${property} = ${JSON.stringify(value)}, pero se recibió ${JSON.stringify(actual[property])}`);
        }
      }
    };
  }

  /**
   * Ejecuta todos los tests registrados.
   * @returns {Object} Resultados de los tests
   */
  function run() {
    results = {
      passed: 0,
      failed: 0,
      total: 0,
      suites: []
    };

    suites.forEach(suite => {
      const suiteResult = {
        name: suite.name,
        tests: [],
        passed: 0,
        failed: 0,
        error: suite.error
      };

      if (suite.error) {
        suiteResult.failed = suite.tests.length || 1;
        results.failed += suiteResult.failed;
        results.total += suiteResult.failed;
      } else {
        suite.tests.forEach(test => {
          const testResult = {
            name: test.name,
            passed: false,
            error: null
          };

          try {
            test.fn();
            testResult.passed = true;
            suiteResult.passed++;
            results.passed++;
          } catch (error) {
            testResult.error = error.message;
            suiteResult.failed++;
            results.failed++;
          }

          suiteResult.tests.push(testResult);
          results.total++;
        });
      }

      results.suites.push(suiteResult);
    });

    return results;
  }

  /**
   * Renderiza los resultados en el DOM.
   * @param {string} containerId - ID del contenedor donde renderizar
   */
  function render(containerId = 'test-results') {
    const container = document.getElementById(containerId);
    if (!container) return;

    const runResults = run();
    const passRate = runResults.total > 0 ? Math.round((runResults.passed / runResults.total) * 100) : 0;

    let html = `
      <div class="test-summary ${runResults.failed === 0 ? 'test-summary--pass' : 'test-summary--fail'}">
        <h2>${runResults.failed === 0 ? '✓ Todos los tests pasan' : '✗ Hay tests fallidos'}</h2>
        <div class="test-stats">
          <span class="test-stat test-stat--pass">${runResults.passed} pasados</span>
          <span class="test-stat test-stat--fail">${runResults.failed} fallidos</span>
          <span class="test-stat">${runResults.total} total</span>
          <span class="test-stat">${passRate}%</span>
        </div>
      </div>
    `;

    runResults.suites.forEach(suite => {
      const suiteClass = suite.failed === 0 ? 'test-suite--pass' : 'test-suite--fail';
      html += `
        <div class="test-suite ${suiteClass}">
          <h3 class="test-suite-name">
            <span class="test-suite-icon">${suite.failed === 0 ? '✓' : '✗'}</span>
            ${suite.name}
            <span class="test-suite-count">(${suite.passed}/${suite.passed + suite.failed})</span>
          </h3>
      `;

      if (suite.error) {
        html += `<div class="test-error">Error en suite: ${suite.error}</div>`;
      }

      suite.tests.forEach(test => {
        const testClass = test.passed ? 'test-item--pass' : 'test-item--fail';
        html += `
          <div class="test-item ${testClass}">
            <span class="test-icon">${test.passed ? '✓' : '✗'}</span>
            <span class="test-name">${test.name}</span>
            ${test.error ? `<div class="test-error">${test.error}</div>` : ''}
          </div>
        `;
      });

      html += '</div>';
    });

    container.innerHTML = html;
  }

  /**
   * Limpia todos los tests registrados.
   */
  function reset() {
    suites.length = 0;
    currentSuite = null;
    results = { passed: 0, failed: 0, total: 0, suites: [] };
  }

  return {
    describe,
    it,
    expect,
    run,
    render,
    reset
  };
})();

// Exportar funciones globales para uso más cómodo
const describe = TestFramework.describe;
const it = TestFramework.it;
const expect = TestFramework.expect;
