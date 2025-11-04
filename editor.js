// Clean Helmets - Editor de Capacetes IA
// Estado da aplicação
const state = {
    originalImage: null,
    currentImage: null,
    canvas: null,
    ctx: null,
    filters: {
        brightness: 100,
        contrast: 100,
        saturation: 100,
        hue: 0
    },
    textElements: []
};

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    initializeCanvas();
    setupEventListeners();
    drawPlaceholder();
});

// Inicializar Canvas
function initializeCanvas() {
    state.canvas = document.getElementById('helmet-canvas');
    state.ctx = state.canvas.getContext('2d');
}

// Configurar Event Listeners
function setupEventListeners() {
    // Upload de arquivo
    const uploadZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('file-input');
    
    uploadZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });
    
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });
    
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            loadImage(file);
        }
    });
    
    // Controles de filtros
    setupFilterControls();
    
    // Presets
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
    });
    
    // Texto
    document.getElementById('add-text-btn').addEventListener('click', addText);
    
    // Botões de ação
    document.getElementById('reset-btn').addEventListener('click', resetCanvas);
    document.getElementById('export-btn').addEventListener('click', exportImage);
    
    // Gerador de prompt IA
    document.getElementById('generate-prompt-btn').addEventListener('click', generateAIPrompt);
    document.getElementById('copy-prompt-btn')?.addEventListener('click', copyPrompt);
}

// Configurar controles de filtros
function setupFilterControls() {
    const filters = ['brightness', 'contrast', 'saturation', 'hue'];
    
    filters.forEach(filter => {
        const slider = document.getElementById(filter);
        const valueDisplay = document.getElementById(`${filter}-value`);
        
        slider.addEventListener('input', (e) => {
            const value = e.target.value;
            valueDisplay.textContent = value;
            state.filters[filter] = value;
            applyFilters();
        });
    });
}

// Carregar imagem do arquivo
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        loadImage(file);
    }
}

// Carregar imagem
function loadImage(file) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            state.originalImage = img;
            state.currentImage = img;
            drawImage();
        };
        img.src = e.target.result;
    };
    
    reader.readAsDataURL(file);
}

// Desenhar imagem no canvas
function drawImage() {
    if (!state.currentImage) return;
    
    const canvas = state.canvas;
    const ctx = state.ctx;
    const img = state.currentImage;
    
    // Calcular dimensões mantendo proporção
    const maxWidth = canvas.width;
    const maxHeight = canvas.height;
    let width = img.width;
    let height = img.height;
    
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = width * ratio;
    height = height * ratio;
    
    // Centralizar imagem
    const x = (canvas.width - width) / 2;
    const y = (canvas.height - height) / 2;
    
    // Limpar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Aplicar filtros
    ctx.filter = getFilterString();
    
    // Desenhar imagem
    ctx.drawImage(img, x, y, width, height);
    
    // Resetar filtro
    ctx.filter = 'none';
    
    // Desenhar textos
    drawTexts();
}

// Obter string de filtros CSS
function getFilterString() {
    const f = state.filters;
    return `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturation}%) hue-rotate(${f.hue}deg)`;
}

// Aplicar filtros
function applyFilters() {
    drawImage();
}

// Aplicar preset
function applyPreset(preset) {
    // Remover classe active de todos
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Adicionar classe active ao botão clicado
    event.target.classList.add('active');
    
    const presets = {
        clean: {
            brightness: 110,
            contrast: 120,
            saturation: 130,
            hue: 80,
            primaryColor: '#C4F82A',
            secondaryColor: '#000000'
        },
        redbull: {
            brightness: 105,
            contrast: 130,
            saturation: 140,
            hue: 220,
            primaryColor: '#1E3A8A',
            secondaryColor: '#FCD34D'
        },
        monster: {
            brightness: 95,
            contrast: 140,
            saturation: 120,
            hue: 100,
            primaryColor: '#10B981',
            secondaryColor: '#000000'
        },
        racing: {
            brightness: 115,
            contrast: 150,
            saturation: 110,
            hue: 0,
            primaryColor: '#EF4444',
            secondaryColor: '#FFFFFF'
        }
    };
    
    const config = presets[preset];
    if (!config) return;
    
    // Aplicar valores
    Object.keys(config).forEach(key => {
        if (key === 'primaryColor') {
            document.getElementById('primary-color').value = config[key];
        } else if (key === 'secondaryColor') {
            document.getElementById('secondary-color').value = config[key];
        } else {
            const slider = document.getElementById(key);
            const valueDisplay = document.getElementById(`${key}-value`);
            if (slider && valueDisplay) {
                slider.value = config[key];
                valueDisplay.textContent = config[key];
                state.filters[key] = config[key];
            }
        }
    });
    
    applyFilters();
}

// Adicionar texto
function addText() {
    const text = document.getElementById('helmet-text').value;
    const size = document.getElementById('text-size').value;
    const color = document.getElementById('text-color').value;
    
    if (!text) {
        alert('Digite um texto primeiro!');
        return;
    }
    
    state.textElements.push({
        text,
        size: parseInt(size),
        color,
        x: state.canvas.width / 2,
        y: 150
    });
    
    drawImage();
}

// Desenhar textos
function drawTexts() {
    const ctx = state.ctx;
    
    state.textElements.forEach(element => {
        ctx.font = `bold ${element.size}px Poppins, sans-serif`;
        ctx.fillStyle = element.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Adicionar contorno
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeText(element.text, element.x, element.y);
        
        // Preencher texto
        ctx.fillText(element.text, element.x, element.y);
    });
}

// Resetar canvas
function resetCanvas() {
    if (!confirm('Deseja resetar todas as edições?')) return;
    
    // Resetar filtros
    state.filters = {
        brightness: 100,
        contrast: 100,
        saturation: 100,
        hue: 0
    };
    
    // Resetar sliders
    ['brightness', 'contrast', 'saturation', 'hue'].forEach(filter => {
        const slider = document.getElementById(filter);
        const valueDisplay = document.getElementById(`${filter}-value`);
        slider.value = state.filters[filter];
        valueDisplay.textContent = state.filters[filter];
    });
    
    // Limpar textos
    state.textElements = [];
    
    // Limpar input de texto
    document.getElementById('helmet-text').value = '';
    
    // Remover classe active dos presets
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Redesenhar
    if (state.originalImage) {
        drawImage();
    } else {
        drawPlaceholder();
    }
}

// Exportar imagem
function exportImage() {
    if (!state.originalImage) {
        alert('Carregue uma imagem primeiro!');
        return;
    }
    
    // Criar canvas temporário em alta resolução
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    
    // Definir resolução alta (2x)
    tempCanvas.width = state.canvas.width * 2;
    tempCanvas.height = state.canvas.height * 2;
    
    // Calcular dimensões
    const img = state.originalImage;
    const maxWidth = tempCanvas.width;
    const maxHeight = tempCanvas.height;
    let width = img.width;
    let height = img.height;
    
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = width * ratio;
    height = height * ratio;
    
    const x = (tempCanvas.width - width) / 2;
    const y = (tempCanvas.height - height) / 2;
    
    // Aplicar filtros
    tempCtx.filter = getFilterString();
    
    // Desenhar imagem
    tempCtx.drawImage(img, x, y, width, height);
    
    // Resetar filtro
    tempCtx.filter = 'none';
    
    // Desenhar textos em alta resolução
    state.textElements.forEach(element => {
        tempCtx.font = `bold ${element.size * 2}px Poppins, sans-serif`;
        tempCtx.fillStyle = element.color;
        tempCtx.textAlign = 'center';
        tempCtx.textBaseline = 'middle';
        
        tempCtx.strokeStyle = '#000000';
        tempCtx.lineWidth = 6;
        tempCtx.strokeText(element.text, element.x * 2, element.y * 2);
        
        tempCtx.fillText(element.text, element.x * 2, element.y * 2);
    });
    
    // Exportar
    tempCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `capacete-clean-helmets-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
    }, 'image/png', 1.0);
}

// Desenhar placeholder
function drawPlaceholder() {
    const ctx = state.ctx;
    const canvas = state.canvas;
    
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#1A1D1F';
    ctx.font = 'bold 32px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Faça upload de uma imagem', canvas.width / 2, canvas.height / 2 - 20);
    
    ctx.font = '18px Poppins, sans-serif';
    ctx.fillStyle = '#9CA3AF';
    ctx.fillText('para começar a editar', canvas.width / 2, canvas.height / 2 + 20);
}

// Gerar prompt para IA
function generateAIPrompt() {
    const description = document.getElementById('ai-description').value;
    
    if (!description) {
        alert('Digite uma descrição primeiro!');
        return;
    }
    
    const prompt = `
Você é uma IA especialista em edição e customização de capacetes para kart e moto.

TAREFA: ${description}

INSTRUÇÕES:
- Mantenha a forma original do capacete sem distorcer
- Aplique pintura automotiva realista com brilho e reflexos
- Use cores vibrantes e contrastantes
- Mantenha a viseira intacta e reflexiva
- Se houver texto/números, use tipografia esportiva legível
- Gere imagem em alta resolução (mínimo 150 dpi)
- Estilo: Racing profissional com acabamento premium

REFERÊNCIAS DE ESTILO:
- Clean Helmets: Verde neon (#C4F82A) com preto, moderno e clean
- Red Bull: Azul marinho com amarelo/dourado, agressivo
- Monster: Verde Monster com preto, energia e velocidade
- Racing Pro: Vermelho com branco, clássico de corrida

Crie um design profissional que pareça ter sido pintado por um especialista em capacetes de corrida.
    `.trim();
    
    document.getElementById('prompt-text').textContent = prompt;
    document.getElementById('generated-prompt').classList.remove('hidden');
}

// Copiar prompt
function copyPrompt() {
    const promptText = document.getElementById('prompt-text').textContent;
    
    navigator.clipboard.writeText(promptText).then(() => {
        const btn = document.getElementById('copy-prompt-btn');
        const originalText = btn.textContent;
        btn.textContent = '✅ Copiado!';
        setTimeout(() => {
            btn.textContent = originalText;
        }, 2000);
    });
}
