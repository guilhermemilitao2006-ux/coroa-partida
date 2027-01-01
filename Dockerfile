FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY servidor.js conta.js loja.js clas.js bando.js ./
COPY jogo ./jogo
# monte um disco permanente em /dados, senão os personagens somem a cada atualização
ENV DADOS=/dados PORT=3000
EXPOSE 3000
CMD ["node", "servidor.js"]
