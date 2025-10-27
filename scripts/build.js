const fs = require('fs-extra');
const path = require('path');
const { minify: minifyJS } = require('terser');
const CleanCSS = require('clean-css');
const htmlMinifier = require('html-minifier');

class BuildSystem {
    constructor() {
        this.sourceDir = path.join(__dirname, '../src');
        this.buildDir = path.join(__dirname, '../dist');
        this.assetsDir = path.join(this.buildDir, 'assets');
    }

    async build() {
        console.log('🚀 Iniciando build de produção...');
        
        try {
            // Limpar diretório de build
            await this.cleanBuildDir();
            
            // Processar CSS
            await this.processCSS();
            
            // Processar JavaScript
            await this.processJS();
            
            // Processar HTML
            await this.processHTML();
            
            // Otimizar imagens
            await this.optimizeImages();
            
            // Validar acessibilidade
            await this.validateAccessibility();
            
            // Gerar sitemap
            await this.generateSitemap();
            
            console.log('✅ Build concluído com sucesso!');
            
        } catch (error) {
            console.error('❌ Erro no build:', error);
            process.exit(1);
        }
    }

    async cleanBuildDir() {
        if (await fs.pathExists(this.buildDir)) {
            await fs.remove(this.buildDir);
        }
        await fs.ensureDir(this.assetsDir);
    }

    async processCSS() {
        console.log('📝 Processando CSS...');
        
        const cssDir = path.join(this.sourceDir, 'assets/css');
        const buildCssDir = path.join(this.assetsDir, 'css');
        
        await fs.ensureDir(buildCssDir);
        
        // Combinar e minificar todos os arquivos CSS
        const cssFiles = await this.getFilesRecursive(cssDir, '.css');
        let combinedCSS = '';
        
        for (const file of cssFiles) {
            const content = await fs.readFile(file, 'utf8');
            combinedCSS += content + '\n';
        }
        
        // Minificar CSS
        const minifier = new CleanCSS({
            level: 2,
            sourceMap: false
        });
        
        const minifiedCSS = minifier.minify(combinedCSS).styles;
        
        // Adicionar banner
        const banner = `/*! ONG Connect Recife - ${new Date().toISOString().split('T')[0]} */\n`;
        
        await fs.writeFile(
            path.join(buildCssDir, 'main.min.css'),
            banner + minifiedCSS
        );
        
        console.log(`✅ CSS otimizado: ${(minifiedCSS.length / 1024).toFixed(2)} KB`);
    }

    async processJS() {
        console.log('📝 Processando JavaScript...');
        
        const jsDir = path.join(this.sourceDir, 'assets/js');
        const buildJsDir = path.join(this.assetsDir, 'js');
        
        await fs.ensureDir(buildJsDir);
        
        // Combinar e minificar todos os arquivos JS
        const jsFiles = await this.getFilesRecursive(jsDir, '.js');
        let combinedJS = '';
        
        for (const file of jsFiles) {
            const content = await fs.readFile(file, 'utf8');
            combinedJS += content + ';\n';
        }
        
        // Minificar JavaScript
        const minifiedJS = await minifyJS(combinedJS, {
            compress: true,
            mangle: true,
            output: {
                comments: false
            }
        });
        
        // Adicionar banner
        const banner = `/*! ONG Connect Recife - ${new Date().toISOString().split('T')[0]} */\n`;
        
        await fs.writeFile(
            path.join(buildJsDir, 'main.min.js'),
            banner + minifiedJS.code
        );
        
        console.log(`✅ JavaScript otimizado: ${(minifiedJS.code.length / 1024).toFixed(2)} KB`);
    }

    async processHTML() {
        console.log('📝 Processando HTML...');
        
        const htmlDir = path.join(this.sourceDir, 'html');
        const buildHtmlDir = path.join(this.buildDir);
        
        const htmlFiles = await this.getFilesRecursive(htmlDir, '.html');
        
        for (const file of htmlFiles) {
            let content = await fs.readFile(file, 'utf8');
            
            // Substituir referências para arquivos otimizados
            content = content
                .replace(/assets\/css\/[^"]+\.css/g, 'assets/css/main.min.css')
                .replace(/assets\/js\/[^"]+\.js/g, 'assets/js/main.min.js')
                .replace(/assets\/images\/([^"]+)\.(jpg|jpeg|png)/g, 'assets/images/optimized/$1.webp');
            
            // Minificar HTML
            const minifiedHTML = htmlMinifier.minify(content, {
                removeComments: true,
                collapseWhitespace: true,
                removeAttributeQuotes: true,
                removeEmptyAttributes: true,
                minifyCSS: true,
                minifyJS: true
            });
            
            const outputFile = path.join(
                buildHtmlDir, 
                path.relative(htmlDir, file)
            );
            
            await fs.ensureDir(path.dirname(outputFile));
            await fs.writeFile(outputFile, minifiedHTML);
        }
        
        console.log(`✅ HTML otimizado: ${htmlFiles.length} arquivos processados`);
    }

    async optimizeImages() {
        console.log('🖼️ Otimizando imagens...');
        
        const imagemin = (await import('imagemin')).default;
        const imageminWebp = (await import('imagemin-webp')).default;
        const imageminMozjpeg = (await import('imagemin-mozjpeg')).default;
        const imageminPngquant = (await import('imagemin-pngquant')).default;
        
        const imagesDir = path.join(this.sourceDir, 'assets/images');
        const optimizedDir = path.join(this.assetsDir, 'images/optimized');
        
        await fs.ensureDir(optimizedDir);
        
        // Converter para WebP
        await imagemin([`${imagesDir}/*.{jpg,jpeg,png}`], {
            destination: optimizedDir,
            plugins: [
                imageminWebp({ quality: 80 })
            ]
        });
        
        // Otimizar JPEG
        await imagemin([`${imagesDir}/*.{jpg,jpeg}`], {
            destination: optimizedDir,
            plugins: [
                imageminMozjpeg({ quality: 80 })
            ]
        });
        
        // Otimizar PNG
        await imagemin([`${imagesDir}/*.png`], {
            destination: optimizedDir,
            plugins: [
                imageminPngquant({ quality: [0.6, 0.8] })
            ]
        });
        
        console.log('✅ Imagens otimizadas e convertidas para WebP');
    }

    async validateAccessibility() {
        console.log('♿ Validando acessibilidade...');
        
        // Esta seria uma validação básica
        // Em produção, usar ferramentas como axe-core
        const htmlFiles = await this.getFilesRecursive(this.buildDir, '.html');
        
        for (const file of htmlFiles) {
            const content = await fs.readFile(file, 'utf8');
            
            // Verificações básicas
            this.validateHTMLAccessibility(content, file);
        }
        
        console.log('✅ Validação de acessibilidade concluída');
    }

    validateHTMLAccessibility(content, filename) {
        const issues = [];
        
        // Verificar lang attribute
        if (!content.includes('lang="pt-BR"')) {
            issues.push(`Missing lang attribute in ${filename}`);
        }
        
        // Verificar title
        if (!content.match(/<title>.*<\/title>/)) {
            issues.push(`Missing title in ${filename}`);
        }
        
        // Verificar alt attributes
        const imgTags = content.match(/<img[^>]+>/g) || [];
        imgTags.forEach(imgTag => {
            if (!imgTag.includes('alt=') && !imgTag.includes('aria-hidden="true"')) {
                issues.push(`Image missing alt attribute in ${filename}`);
            }
        });
        
        if (issues.length > 0) {
            console.warn('⚠️ Issues de acessibilidade encontradas:');
            issues.forEach(issue => console.warn(`  - ${issue}`));
        }
    }

    async generateSitemap() {
        console.log('🗺️ Gerando sitemap...');
        
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>https://ongconnectrecife.org.br/</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc>https://ongconnectrecife.org.br/projetos</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>https://ongconnectrecife.org.br/cadastro</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.7</priority>
    </url>
</urlset>`;
        
        await fs.writeFile(path.join(this.buildDir, 'sitemap.xml'), sitemap);
        console.log('✅ Sitemap gerado');
    }

    async getFilesRecursive(dir, extension) {
        const files = [];
        
        async function scanDirectory(currentDir) {
            const items = await fs.readdir(currentDir, { withFileTypes: true });
            
            for (const item of items) {
                const fullPath = path.join(currentDir, item.name);
                
                if (item.isDirectory()) {
                    await scanDirectory(fullPath);
                } else if (item.isFile() && item.name.endsWith(extension)) {
                    files.push(fullPath);
                }
            }
        }
        
        await scanDirectory(dir);
        return files;
    }
}

// Executar build
if (require.main === module) {
    const buildSystem = new BuildSystem();
    buildSystem.build();
}

module.exports = BuildSystem;