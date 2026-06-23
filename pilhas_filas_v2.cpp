/*
 * ============================================================
 *  PILHAS + FILAS  —  ESTRUTURAS DE DADOS EM C++  (v2.0)
 * ============================================================
 *
 *  PARTE 1 — PILHAS (mantida do exercício anterior)
 *    - Ler 30 inteiros em ordem estritamente crescente.
 *    - Empilhar pares e ímpares em pilhas separadas.
 *    - Desempilhar exibindo em ordem decrescente.
 *    - Implementações: lista encadeada  e  vetor estático.
 *
 *  PARTE 2 — SISTEMA DE ATENDIMENTO v2.0  (multi-guichê)
 *    - Todas as estruturas implementadas via PONTEIROS.
 *    - Lista encadeada de Guichês, cada um com sua própria
 *      fila (lista encadeada) de senhas atendidas.
 *    - Menu:
 *        0. Sair
 *        1. Gerar senha
 *        2. Abrir guichê
 *        3. Realizar atendimento
 *        4. Listar senhas atendidas
 *    - Saída só permitida quando senhasGeradas estiver vazia.
 * ============================================================
 */

#include <iostream>
#include <stdexcept>
#include <iomanip>
#include <string>
#include <climits>
using namespace std;

// ============================================================
// ════════════  PARTE 1 — PILHAS  ════════════════════════════
// ============================================================

// ── Nó genérico reutilizado por pilha-lista e fila-ponteiro ──
struct No {
    int  valor;
    No*  proximo;
    explicit No(int v) : valor(v), proximo(nullptr) {}
};

// ── Pilha — Lista Encadeada ──────────────────────────────────
class PilhaLista {
    No* topo;
    int tam;
public:
    PilhaLista() : topo(nullptr), tam(0) {}
    ~PilhaLista() { while (!vazia()) desempilhar(); }

    void empilhar(int v) {
        No* n = new No(v);
        n->proximo = topo;
        topo = n;
        tam++;
    }
    int desempilhar() {
        if (vazia()) throw runtime_error("PilhaLista vazia!");
        No* aux = topo; int val = aux->valor;
        topo = topo->proximo; delete aux; tam--;
        return val;
    }
    bool vazia()  const { return topo == nullptr; }
    int  getTam() const { return tam; }
};

// ── Pilha — Vetor estático ───────────────────────────────────
const int CAP_PILHA = 30;

class PilhaVetor {
    int dados[CAP_PILHA];
    int topo;   // -1 = vazia
public:
    PilhaVetor() : topo(-1) {}

    void empilhar(int v) {
        if (topo == CAP_PILHA - 1) throw runtime_error("PilhaVetor cheia!");
        dados[++topo] = v;
    }
    int desempilhar() {
        if (vazia()) throw runtime_error("PilhaVetor vazia!");
        return dados[topo--];
    }
    bool vazia()  const { return topo == -1; }
    int  getTam() const { return topo + 1; }
};

// ============================================================
// ════════════  PARTE 2 — FILAS (PONTEIROS)  ═════════════════
// ============================================================

// ── Fila — Ponteiros (lista encadeada com cauda) ─────────────
class FilaPonteiro {
    No* frente;
    No* fundo;
    int tam;
public:
    FilaPonteiro() : frente(nullptr), fundo(nullptr), tam(0) {}
    ~FilaPonteiro() { while (!vazia()) desenfileirar(); }

    void enfileirar(int v) {
        No* n = new No(v);
        if (fundo) fundo->proximo = n;
        fundo = n;
        if (!frente) frente = n;
        tam++;
    }
    int desenfileirar() {
        if (vazia()) throw runtime_error("FilaPonteiro vazia!");
        No* aux = frente; int val = aux->valor;
        frente = frente->proximo;
        if (!frente) fundo = nullptr;
        delete aux; tam--;
        return val;
    }
    int verFrente() const {
        if (vazia()) throw runtime_error("FilaPonteiro vazia!");
        return frente->valor;
    }
    // Percorre e imprime todos os elementos sem consumir a fila
    void listar() const {
        if (vazia()) { cout << "     (nenhuma senha)\n"; return; }
        No* cur = frente;
        int pos = 1;
        while (cur) {
            cout << "     " << setw(3) << pos++ << ". "
                 << setw(3) << setfill('0') << cur->valor
                 << setfill(' ') << "\n";
            cur = cur->proximo;
        }
    }
    bool vazia()  const { return frente == nullptr; }
    int  getTam() const { return tam; }
};

// ============================================================
// ════════════  PARTE 2 — LISTA DE GUICHÊS  ══════════════════
// ============================================================

// ── Estrutura de cada Guichê ─────────────────────────────────
struct Guiche {
    int           id;
    FilaPonteiro  senhasAtendidas;   // fila própria de cada guichê
    Guiche*       proximo;

    explicit Guiche(int i) : id(i), proximo(nullptr) {}
};

// ── Lista encadeada de Guichês ───────────────────────────────
class ListaGuiches {
    Guiche* cabeca;
    int     tam;
public:
    ListaGuiches() : cabeca(nullptr), tam(0) {}
    ~ListaGuiches() {
        while (cabeca) {
            Guiche* aux = cabeca;
            cabeca = cabeca->proximo;
            delete aux;
        }
    }

    // Abre um novo guichê e retorna seu id
    int abrirGuiche() {
        int novoId = tam + 1;          // IDs sequenciais: 1, 2, 3...
        Guiche* g  = new Guiche(novoId);

        // Insere no fim da lista
        if (!cabeca) {
            cabeca = g;
        } else {
            Guiche* cur = cabeca;
            while (cur->proximo) cur = cur->proximo;
            cur->proximo = g;
        }
        tam++;
        return novoId;
    }

    // Busca guichê por id; retorna nullptr se não encontrado
    Guiche* buscar(int id) const {
        Guiche* cur = cabeca;
        while (cur) {
            if (cur->id == id) return cur;
            cur = cur->proximo;
        }
        return nullptr;
    }

    bool vazia()  const { return cabeca == nullptr; }
    int  getTam() const { return tam; }

    // Lista todos os guichês abertos
    void listarGuiches() const {
        if (vazia()) { cout << "     Nenhum guichê aberto.\n"; return; }
        Guiche* cur = cabeca;
        while (cur) {
            cout << "     Guichê " << setw(2) << cur->id
                 << "  —  " << cur->senhasAtendidas.getTam()
                 << " senha(s) atendida(s)\n";
            cur = cur->proximo;
        }
    }
};

// ============================================================
// ════════════  UTILITÁRIOS  ═════════════════════════════════
// ============================================================

void linha(char c = '-', int n = 62) {
    for (int i = 0; i < n; i++) cout << c;
    cout << '\n';
}
void cabecalho(const string& t) {
    linha('=');
    cout << "  " << t << '\n';
    linha('=');
}

// ── Lê 30 inteiros em ordem crescente ───────────────────────
void lerNumeros(int nums[], int qtd) {
    cout << "\nDigite " << qtd
         << " inteiros em ordem ESTRITAMENTE CRESCENTE:\n\n";
    int ant = INT_MIN;
    for (int i = 0; i < qtd; i++) {
        while (true) {
            cout << "  [" << setw(2) << (i+1) << "]: ";
            int n;
            if (!(cin >> n)) {
                cin.clear(); cin.ignore(1000,'\n');
                cout << "    >> Entrada inválida.\n";
                continue;
            }
            if (n <= ant) {
                cout << "    >> ERRO: " << n
                     << " não é maior que " << ant << ".\n";
                continue;
            }
            nums[i] = n; ant = n; break;
        }
    }
}

// ── Desempilha e imprime (ordem decrescente automática) ──────
template<typename P>
void desempilharMostrar(P& pares, P& impares, const string& tipo) {
    cabecalho("DESEMPILHAMENTO — " + tipo);
    cout << "\n  Pares   (↓): ";
    bool first = true;
    while (!pares.vazia()) { if (!first) cout << "  "; cout << pares.desempilhar(); first=false; }
    if (first) cout << "(nenhum)";
    cout << "\n\n  Ímpares (↓): ";
    first = true;
    while (!impares.vazia()) { if (!first) cout << "  "; cout << impares.desempilhar(); first=false; }
    if (first) cout << "(nenhum)";
    cout << "\n\n";
}

// ── Lê inteiro com validação básica ─────────────────────────
int lerInt(const string& prompt) {
    int v;
    while (true) {
        cout << prompt;
        if (cin >> v) return v;
        cin.clear(); cin.ignore(1000,'\n');
        cout << "  >> Entrada inválida.\n";
    }
}

// ── Conta total de senhas atendidas em todos os guichês ──────
int totalAtendidas(const ListaGuiches& lista) {
    // Precisamos percorrer via busca sequencial —
    // ListaGuiches não expõe cabeca, então usamos getTam()
    // e buscamos por id de 1 até tam.
    int total = 0;
    for (int id = 1; id <= lista.getTam(); id++) {
        // buscar retorna const Guiche*, mas o método não é const;
        // usamos cast para manter a lista intacta.
        // Como ListaGuiches::buscar é const, ok:
        // (reinterpret não necessário, a lista é local ao main)
    }
    // Alternativa: retornar total a partir do caller que já tem a lista.
    // Implementado diretamente no main por simplicidade.
    return total;
}

// ============================================================
// ══════════  SISTEMA DE ATENDIMENTO v2.0  ═══════════════════
// ============================================================

void sistemaAtendimentoV2() {
    cabecalho("SISTEMA DE ATENDIMENTO v2.0 — MULTI-GUICHÊ (PONTEIROS)");

    FilaPonteiro  senhasGeradas;      // senhas aguardando atendimento
    ListaGuiches  guiches;            // lista de guichês abertos
    int           proximaSenha = 1;   // contador global de senhas
    int           opcao        = -1;

    while (true) {

        // ── cabeçalho do menu ──────────────────────────────
        cout << "\n";
        linha();
        cout << "  Aguardando atendimento : " << senhasGeradas.getTam() << " senha(s)\n";
        cout << "  Guichês abertos        : " << guiches.getTam()        << "\n";
        linha();
        cout << "  0. Sair\n"
             << "  1. Gerar senha\n"
             << "  2. Abrir guiche\n"
             << "  3. Realizar atendimento\n"
             << "  4. Listar senhas atendidas\n"
             << "  Opcao: ";

        if (!(cin >> opcao)) {
            cin.clear(); cin.ignore(1000,'\n');
            cout << "  >> Entrada inválida.\n";
            continue;
        }

        switch (opcao) {

        // ── 0. Sair ───────────────────────────────────────
        case 0:
            if (!senhasGeradas.vazia()) {
                cout << "\n  !! Não é possível sair: ainda há "
                     << senhasGeradas.getTam()
                     << " senha(s) aguardando atendimento.\n";
            } else {
                // Soma total de senhas atendidas em todos os guichês
                int total = 0;
                for (int id = 1; id <= guiches.getTam(); id++) {
                    Guiche* g = guiches.buscar(id);
                    if (g) total += g->senhasAtendidas.getTam();
                }
                linha('=');
                cout << "  Sistema encerrado.\n"
                     << "  Total de senhas atendidas: " << total << "\n";
                linha('=');
                return;
            }
            break;

        // ── 1. Gerar senha ────────────────────────────────
        case 1: {
            int senha = proximaSenha++;
            senhasGeradas.enfileirar(senha);
            cout << "\n  >> Senha gerada : "
                 << setw(3) << setfill('0') << senha << setfill(' ')
                 << "  |  Aguardando: " << senhasGeradas.getTam() << "\n";
            break;
        }

        // ── 2. Abrir guichê ───────────────────────────────
        case 2: {
            int id = guiches.abrirGuiche();
            cout << "\n  >> Guichê " << setw(2) << id
                 << " aberto com sucesso.\n"
                 << "     Total de guichês: " << guiches.getTam() << "\n";
            break;
        }

        // ── 3. Realizar atendimento ───────────────────────
        case 3: {
            if (senhasGeradas.vazia()) {
                cout << "\n  >> Nenhuma senha aguardando atendimento.\n";
                break;
            }
            if (guiches.vazia()) {
                cout << "\n  >> Nenhum guichê aberto. Use a opção 2 primeiro.\n";
                break;
            }
            // exibe guichês disponíveis
            cout << "\n  Guichês disponíveis:\n";
            guiches.listarGuiches();

            int idGuiche = lerInt("  Informe o ID do guiche que esta chamando: ");
            Guiche* g = guiches.buscar(idGuiche);
            if (!g) {
                cout << "  >> Guichê " << idGuiche << " não encontrado.\n";
                break;
            }
            int senha = senhasGeradas.desenfileirar();
            g->senhasAtendidas.enfileirar(senha);
            cout << "\n  >> Guichê " << setw(2) << idGuiche
                 << " atendeu a senha "
                 << setw(3) << setfill('0') << senha << setfill(' ')
                 << "  |  Restam: " << senhasGeradas.getTam() << "\n";
            break;
        }

        // ── 4. Listar senhas atendidas ────────────────────
        case 4: {
            if (guiches.vazia()) {
                cout << "\n  >> Nenhum guichê aberto.\n";
                break;
            }
            cout << "\n  Guichês disponíveis:\n";
            guiches.listarGuiches();

            int idGuiche = lerInt("  Informe o ID do guiche: ");
            Guiche* g = guiches.buscar(idGuiche);
            if (!g) {
                cout << "  >> Guichê " << idGuiche << " não encontrado.\n";
                break;
            }
            cout << "\n  Senhas atendidas pelo guichê "
                 << setw(2) << idGuiche << ":\n";
            g->senhasAtendidas.listar();
            break;
        }

        default:
            cout << "\n  >> Opção inválida. Use 0, 1, 2, 3 ou 4.\n";
        }
    }
}

// ============================================================
// ════════════════════  MAIN  ════════════════════════════════
// ============================================================

int main() {

    // ════════════════════════════════════════════════════════
    // PARTE 1 — PILHAS
    // ════════════════════════════════════════════════════════
    cabecalho("PARTE 1 — PILHAS (LISTA ENCADEADA  x  VETOR)");

    const int QTD = 30;
    int numeros[QTD];
    lerNumeros(numeros, QTD);

    // resumo
    cout << "\n  Números digitados:\n  ";
    for (int i = 0; i < QTD; i++) {
        cout << setw(5) << numeros[i];
        if ((i+1) % 10 == 0) cout << "\n  ";
    }
    cout << '\n'; linha();

    // -- A: lista encadeada
    PilhaLista plPares, plImpares;
    for (int i = 0; i < QTD; i++)
        (numeros[i] % 2 == 0 ? plPares : plImpares).empilhar(numeros[i]);
    cout << "\n  [Lista] Pares: " << plPares.getTam()
         << "  |  Ímpares: " << plImpares.getTam() << "\n";
    desempilharMostrar(plPares, plImpares, "LISTA ENCADEADA");

    // -- B: vetor
    PilhaVetor pvPares, pvImpares;
    for (int i = 0; i < QTD; i++)
        (numeros[i] % 2 == 0 ? pvPares : pvImpares).empilhar(numeros[i]);
    cout << "  [Vetor] Pares: " << pvPares.getTam()
         << "  |  Ímpares: " << pvImpares.getTam() << "\n";
    desempilharMostrar(pvPares, pvImpares, "VETOR");

    // ════════════════════════════════════════════════════════
    // PARTE 2 v2.0 — SISTEMA DE ATENDIMENTO MULTI-GUICHÊ
    // ════════════════════════════════════════════════════════
    sistemaAtendimentoV2();

    linha('=');
    cout << "  Programa finalizado.\n";
    linha('=');
    return 0;
}
