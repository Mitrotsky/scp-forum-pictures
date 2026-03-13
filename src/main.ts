import { api, type ArticleFile } from "./api.ts";


interface ImageOptions {
    display: "block" | "inline";
    alignment: "left" | "center" | "right";
    width: string;
    widthType: "px" | "percent";
    hoverText: string;
}


const defaultOptions: ImageOptions = {
    display: "block",
    alignment: "left",
    width: "400",
    widthType: "px",
    hoverText: "",
}


class OptionManager {
    public optionElements = {
        display: {
            block: document.getElementById("pos-block") as HTMLInputElement,
            inline: document.getElementById("pos-inline") as HTMLInputElement,
        },
        alignment: {
            left: document.getElementById("alignment-left") as HTMLInputElement,
            center: document.getElementById("alignment-center") as HTMLInputElement,
            right: document.getElementById("alignment-right") as HTMLInputElement,
        },
        widthType: {
            px: document.getElementById("widthType-px") as HTMLInputElement,
            percent: document.getElementById("widthType-percent") as HTMLInputElement,
        },
        widthValue: document.getElementById("width") as HTMLInputElement,
        hoverTextValue: document.getElementById("misc-title") as HTMLInputElement,
    }

    public constructor() {
        const inputElementsQuerySelector = ":is(#alignment, #size) :is(input)";
        this.optionElements.display.block.addEventListener("change", () => {
            document.querySelectorAll(inputElementsQuerySelector).forEach((element)  => {
                (element as HTMLInputElement).disabled = false;
            });
        });
        this.optionElements.display.inline.addEventListener("change", () => {
            document.querySelectorAll(inputElementsQuerySelector).forEach((element)  => {
                (element as HTMLInputElement).disabled = true;
            });
        });
    }

    public getOptions(): ImageOptions {
        const width = this.optionElements.widthValue.value;
        const hoverText = this.optionElements.hoverTextValue.value;

        return {
            display: OptionManager.parseGroup(this.optionElements.display, defaultOptions.display),
            alignment: OptionManager.parseGroup(this.optionElements.alignment, defaultOptions.alignment),
            widthType: OptionManager.parseGroup(this.optionElements.widthType, defaultOptions.widthType),
            width: width ? width : defaultOptions.width,
            hoverText: hoverText ? hoverText : defaultOptions.hoverText,
        }
    }

    public setOptions(options: ImageOptions): void {
        this.optionElements.display[options.display].checked = true;
        this.optionElements.alignment[options.alignment].checked = true;
        this.optionElements.widthType[options.widthType].checked = true;
        this.optionElements.widthValue.value = options.width;
        this.optionElements.hoverTextValue.value = options.hoverText;
    }

    public static parseGroup<T extends Record<string, HTMLInputElement | null>>(optionGroup: T, fallback: keyof T): keyof T {
        for (const key in optionGroup) {
            if (optionGroup[key]?.checked) return key;
        }
        return fallback;
    }
}


class GalleryManager {
    public images: HTMLDivElement[] = [];
    public gallery = document.getElementById("podium") as HTMLDivElement;
    public selectedImage: HTMLImageElement | null = null;

    public addImage(fileData: ArticleFile) {
        if (!GalleryManager.isValidFile(fileData)) return;

        const imageWrapper = document.createElement("div");
        const image = document.createElement("img");
        image.src = `https://scpfoundation.net/local--files/draft:images/${fileData.name}`;
        image.alt = fileData.name;

        const onClickCallback = () => {
            for (const image of this.images) {
                image.classList.remove("selected");
            }
            this.selectedImage = image;
            imageWrapper.classList.add("selected");
        }

        imageWrapper.addEventListener("click", onClickCallback);
        imageWrapper.appendChild(image);
        this.gallery.appendChild(imageWrapper);
        this.images.push(imageWrapper);
    }

    public static isValidFile(fileData: ArticleFile) {
        const forbiddenSymbols = ["<", ">"];
        if (!fileData.mimeType.startsWith("image/")) return false;
        return !forbiddenSymbols.some(symbol => fileData.name.includes(symbol));
    }
}


class Gallery {
    public galleryManager: GalleryManager = new GalleryManager();
    public optionManager: OptionManager = new OptionManager();
    public resultField = document.getElementById("result") as HTMLDivElement;
    public refreshButton = document.getElementById("refresh") as HTMLButtonElement;

    public onClickCallback = () => {  // Constructs the styles
        const options = this.optionManager.getOptions();
        const selectedImage = this.galleryManager.selectedImage;

        const alignmentStyle = {
            left: "margin-right: auto;",
            center: "margin-inline: auto;",
            right: "margin-left: auto;",
        }
        const widthTypeStyle = {
            px: "px",
            percent: "%",
        }

        if (selectedImage) {
            const isInline = options.display === "inline";
            const displayStyleLiteral = isInline ? "height: 1.2lh; vertical-align: bottom;" : "display: block;";
            const hoverTextLiteral = options.hoverText;
            const sourceField = this.resultField.querySelector(".source") as HTMLDivElement;

            if (!isInline) {
                const alignmentLiteral = alignmentStyle[options.alignment];
                const widthLiteral = `width: min(${options.width}${widthTypeStyle[options.widthType]}, 100%);`;

                sourceField.innerHTML = Gallery.composeString(selectedImage.src, [displayStyleLiteral, alignmentLiteral, widthLiteral].join(" "), hoverTextLiteral);
            } else {
                sourceField.innerHTML = Gallery.composeString(selectedImage.src, [displayStyleLiteral].join(" "), hoverTextLiteral);
            }
        }
    }

    public constructor(files: ArticleFile[]) {
        this.optionManager.setOptions(defaultOptions);

        this.resultField.addEventListener("click", () => {
            const contents = this.resultField.querySelector(".source")?.innerHTML;
            if (contents) {
                const inp = document.createElement('textarea');
                inp.value = contents;
                document.body.appendChild(inp);
                inp.select();
                document.execCommand('copy');  // Deprecated? Ну и хуй с ним! По крайней мере оно работает.
                document.body.removeChild(inp);

                const selectedMessageElement = this.resultField.querySelector(".copied") as HTMLDivElement;
                selectedMessageElement.style.opacity = "1";
                setTimeout(myTimer, 1500);
                function myTimer() {
                    selectedMessageElement.style.opacity = "0";
                }
            }
        });
        this.refreshButton.addEventListener("click", async () => {
            this.refresh((await api.fetchArticleFiles("draft:images")).files);
        });

        this.refresh(files);

        document.querySelectorAll(":is(#settings) :is(input)").forEach((element) => {
            element.addEventListener("change", this.onClickCallback);
        });

    }

    public refresh(files: ArticleFile[]) {
        // Наивное обновление. todo Нужно сравнивать файлы между обновлениями и обновлять только изменившиеся.
        if (this.galleryManager.images.length !== 0) {
            for (const imageWrapper of this.galleryManager.images) imageWrapper.removeEventListener("click", this.onClickCallback);
            this.galleryManager.images = [];
            this.galleryManager.gallery.innerHTML = "";
        }

        for (const file of files) this.galleryManager.addImage(file);

        for (const imageWrapper of this.galleryManager.images) {
            imageWrapper.addEventListener("click", this.onClickCallback);
        }
    }

    public static composeString(url: string, style: string, hoverText?: string): string {
        if (hoverText?.length === 0) return `[[image ${url} style="${style}"]]`;
        return `[[image ${url} title="${hoverText}" style="${style}"]]`;
    }
}


const files = (await api.fetchArticleFiles("draft:images")).files;
new Gallery(files)
