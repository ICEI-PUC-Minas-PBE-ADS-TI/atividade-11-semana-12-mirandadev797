//constantes
const API_KEY = "3aa12dd9929d37aa75dc04ee6ecc227d";

// URL base da API da TMDB
const BASE_URL = "https://api.themoviedb.org/3";

// URL base para montar o caminho completo dos posters
// A TMDB devolve só o caminho final (ex: /abc123.jpg)
// Você precisa juntar esse prefixo com o caminho
const IMG_BASE_URL = "https://image.tmdb.org/t/p/w500";


// FUNÇÃO 1: fetchMovies: requisição à API

async function fetchMovies(query = "") { // async indica que essa função tem operações assíncronas (requisição à API). query vazio significa que o parâmetro é opcional

    //URL de acordo com se tem busca ou não
    let url;

    if (query) {
        // Se o usuário digitou alguma coisa, usa o endpoint de busca
        // encodeURIComponent garante que acentos e espaços não quebrem a URL
        url = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=pt-BR&query=${encodeURIComponent(query)}`; // endpoint escolhido: busca de filmes
    } else {
        //nada, busca os filmes populares
        url = `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=pt-BR`; // endpoint escolhido: filmes populares 
    }

    // Faz requisição com Fetch
    // await pausa até a resposta chegar
    const response = await fetch(url); 

    // Converte a resposta stringpara objeto no JavaScript
    // await pausa até a conversão acabar
    const data = await response.json();

    // data.results é o array com os filmes
    // Retorna o array p quem chamou a fnção
    return data.results;
}
// FUNÇÃO 2: createMovieCard : ciação do card de filme (HTML) a partir dos dados da API
function createMovieCard(movie) {

    const card = document.createElement("div"); //card do filme é uma div

    // Adiciona a classe CSS "card" pra estilizar
    card.classList.add("card"); 

    // Pega só o ano da data de lançamento. pega ano de lançãmento. Se não tiver data, mostra "N/A"
    const year = movie.release_date ? movie.release_date.slice(0, 4) : "N/A";

    // Arredonda a nota pra 1 casa decimal (ex: 7.456 → 7.5)
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";

    // Limita a sinopse a 120 caracteres pra não ficar gigante no card
    // Se não tiver sinopse, mostra uma mensagem padrão
    const overview = movie.overview
        ? movie.overview.slice(0, 120) + "..."
        : "Sem sinopse disponível.";

    // Monta o caminho completo da imagem do poster
    // Se não tiver poster, usa uma imagem genérica de placeholder
    const poster = movie.poster_path
        ? IMG_BASE_URL + movie.poster_path
        : "https://via.placeholder.com/200x300?text=Sem+Poster";

    // innerHTML preenche o card com HTML de uma vez
    // Backticks (`) permitem usar variáveis dentro da string com ${}
    card.innerHTML = `
        <img src="${poster}" alt="Poster de ${movie.title}">
        <h3>${movie.title}</h3>
        <p>📅 ${year}</p>
        <p>⭐ ${rating}</p>
        <p>${overview}</p>
    `;

    // Retorna o card criado (ainda não está na página, só na memória)
    return card;
}


// FUNÇÃO 3: renderMovies - coloca os cards na página
function renderMovies(movies) {

    // Pega o container onde os cards vão entrar
    const container = document.getElementById("movie-list");

    // Limpa tudo que tinha antes (ex: resultados anteriores)
    container.innerHTML = "";

    // Se o array vier vazio, mostra mensagem e para
    if (movies.length === 0) {
        showMessage("Nenhum filme encontrado.");
        return; // sai da função aqui
    }

    // Percorre cada filme do array
    // Para cada um, cria um card e adiciona no container
    movies.forEach(movie => {
        const card = createMovieCard(movie);
        container.appendChild(card); // appendChild coloca o card dentro do container
    });
}


//  FUNÇÃO 4: showMessage - feedback para o usuário (carregando, erros, etc)
function showMessage(text) {
    // Pega o elemento <p id="message"> do HTML
    const msg = document.getElementById("message");

    // Define o texto que vai aparecer nele
    msg.textContent = text;
}


// FUNÇÃO 5: init
// entrada: roda quando a página carrega

async function init() {

    // Mostra "Carregando..." enquanto a requisição não termina
    showMessage("Carregando filmes...");

    // try/catch captura erros (ex: internet caiu, API fora do ar)
    try {
        // Busca os filmes populares (sem query = popular)
        const movies = await fetchMovies();

        // Limpa a mensagem de carregamento
        showMessage("");

        // Renderiza os filmes na página
        renderMovies(movies);

    } catch (error) {
        // mostra mensagem de erro caso deê errado
        showMessage("Erro ao carregar filmes. Tente novamente.");
        console.error(error); // mostra detalhes no console do navegador
    }
}


// Conecta o botão à função de busca
const btn = document.getElementById("btnSearch");

// Quando o botão for clicado, roda:
btn.addEventListener("click", async () => {

    // Pega o que o usuário digitou no campo de busca
    // .trim() remove espaços em branco do início e fim
    const query = document.getElementById("search").value.trim();

    showMessage("Buscando...");

    try {
        // Passa o texto digitado para o fetchMovies
        const movies = await fetchMovies(query);
        showMessage("");
        renderMovies(movies);
    } catch (error) {
        showMessage("Erro na busca. Tente de novo.");
        console.error(error);
    }
});


init(); // Roda a função init quando o script é carregado

//const API_KEY = "3aa12dd9929d37aa75dc04ee6ecc227d"; 
  