/**
 * Plain-language definitions of recurring technical terms in labels (review 2026-12-01, editorial
 * F6: labels written for specialists). General definitions written by the project, not data:
 * no value comes from here. The sheet lists the terms found in the label of the open value.
 */
import type { Lang } from './i18n';

export interface Term { readonly match: RegExp; readonly term: string; readonly def: Readonly<Record<Lang, string>> }

export const GLOSSARY: readonly Term[] = [
  { match: /\bL1D?\b|\bL2\b|\bL3\b/, term: 'L1, L2, L3', def: {
    fr: 'Niveaux de mémoire cache du processeur, du plus petit et plus rapide (L1) au plus grand et plus lent (L3).',
    en: 'Processor cache levels, from the smallest and fastest (L1) to the largest and slowest (L3).' } },
  { match: /load-to-use/i, term: 'load-to-use', def: {
    fr: 'Délai entre la demande d’une donnée en mémoire et le moment où le processeur peut s’en servir.',
    en: 'Delay between asking for data in memory and the moment the processor can use it.' } },
  { match: /\bDRAM\b|\bDDR\d\b|mémoire vive|main memory/i, term: 'DRAM', def: {
    fr: 'Mémoire vive principale de l’ordinateur, bien plus lente que les caches.',
    en: 'The computer’s main memory, much slower than the caches.' } },
  { match: /\bHBM\d?E?\b/, term: 'HBM', def: {
    fr: 'Mémoire empilée à très haut débit, placée près des processeurs graphiques et accélérateurs.',
    en: 'Stacked very-high-bandwidth memory placed next to GPUs and accelerators.' } },
  { match: /\bRTT\b/, term: 'RTT', def: {
    fr: 'Temps d’aller-retour d’un message sur un réseau.', en: 'Round-trip time of a message over a network.' } },
  { match: /\bRTO\b/, term: 'RTO', def: {
    fr: 'Délai au bout duquel TCP renvoie un paquet resté sans accusé de réception.', en: 'Time after which TCP resends a packet that was not acknowledged.' } },
  { match: /\bTCP\b/, term: 'TCP', def: {
    fr: 'Protocole d’Internet qui garantit la livraison des données dans l’ordre.', en: 'Internet protocol that delivers data reliably and in order.' } },
  { match: /\bTTFT\b/, term: 'TTFT', def: {
    fr: 'Délai avant le premier mot (jeton) produit par un modèle de langage.', en: 'Time to the first word (token) produced by a language model.' } },
  { match: /\bTPOT\b/, term: 'TPOT', def: {
    fr: 'Temps moyen entre deux mots (jetons) produits par un modèle de langage.', en: 'Average time between two words (tokens) produced by a language model.' } },
  { match: /\bQD\d+\b/, term: 'QD', def: {
    fr: 'Profondeur de file : nombre de requêtes envoyées en même temps à un disque.', en: 'Queue depth: number of requests sent to a drive at the same time.' } },
  { match: /\bHPL\b|\bTOP500\b/, term: 'TOP500, HPL', def: {
    fr: 'Classement des superordinateurs, mesuré par le test de calcul HPL (Linpack).', en: 'Ranking of supercomputers, measured with the HPL (Linpack) benchmark.' } },
  { match: /\bCXL\b/, term: 'CXL', def: {
    fr: 'Liaison rapide entre processeur, mémoire et accélérateurs, bâtie sur PCI Express.', en: 'Fast link between processor, memory and accelerators, built on PCI Express.' } },
  { match: /\bGPU\b|\bH100\b|\bH200\b|\bB200\b|\bMI300X\b/, term: 'GPU', def: {
    fr: 'Processeur graphique, très utilisé pour le calcul parallèle et l’intelligence artificielle.', en: 'Graphics processor, widely used for parallel computing and artificial intelligence.' } },
  { match: /\bfT\b|\bfmax\b|\bTBH\b|\bHBT\b/, term: 'fT, fmax, TBH/HBT', def: {
    fr: 'Fréquences limites d’un transistor (bipolaire à hétérojonction, TBH) : au-delà, il n’amplifie plus.', en: 'Limit frequencies of a transistor (heterojunction bipolar, HBT): above them it no longer amplifies.' } },
  { match: /oscillateur en anneau|ring oscillator|\bFD-?SOI\b/i, term: 'oscillateur en anneau / ring oscillator', def: {
    fr: 'Boucle d’inverseurs logiques qui oscille ; sa période mesure le délai d’une porte logique.', en: 'Loop of logic inverters that oscillates; its period measures the delay of one logic gate.' } },
  { match: /\bqubits?\b|\bT1\b|\bT2\b/i, term: 'qubit, T1, T2', def: {
    fr: 'Bit quantique ; T1 et T2 mesurent combien de temps il garde son état avant de le perdre.', en: 'Quantum bit; T1 and T2 measure how long it keeps its state before losing it.' } },
  { match: /\bUSB\b/, term: 'USB', def: {
    fr: 'Liaison série des périphériques (clavier, souris, disques).', en: 'Serial link for peripherals (keyboard, mouse, drives).' } },
  { match: /\bKPTI\b/, term: 'KPTI', def: {
    fr: 'Protection du noyau Linux contre la faille Meltdown, qui rend les appels système plus coûteux.', en: 'Linux kernel protection against the Meltdown flaw, which makes system calls more costly.' } },
];

/** Terms whose pattern appears in a label (both languages are searched). */
export function termsIn(text: string): Term[] {
  return GLOSSARY.filter((g) => g.match.test(text));
}
