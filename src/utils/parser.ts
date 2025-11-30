export const parsePuzzle = (raw: string): number[] => {
    const clean = raw
        .split('\n')
        .filter(line => !line.trim().startsWith('#') && line.trim() !== '')
        .map(line => line.trim().split(/\s+/))
        .flat()
        .map(Number);

    if (clean.length !== 81) {
        console.warn('Parsed puzzle length is not 81:', clean.length);
    }

    return clean;
};
