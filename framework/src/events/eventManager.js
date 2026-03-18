export class DotEvent {
    constructor(nativeEvent) {
        this.nativeEvent = nativeEvent;
        this.propagationStopped = false;
        this.target = nativeEvent.target;               // element that fired the event
        this.currentTarget = nativeEvent.currentTarget; // element currently processing event
        this.type = nativeEvent.type;
    }

    preventDefault() {
        this.nativeEvent.preventDefault();
    }

    stopPropagation() {
        this.propagationStopped = true;
    }
}

