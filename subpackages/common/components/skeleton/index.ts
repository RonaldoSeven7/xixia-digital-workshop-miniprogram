Component({
  properties: {
    loading: {
      type: Boolean,
      value: true,
      observer(newVal) {
        if (!newVal) {
          // Loading finished: Start transition
          this.setData({ isFading: true });
          setTimeout(() => {
            this.setData({ showSkeleton: false, isFading: false });
          }, 300);
        } else {
          // Loading started
          this.setData({ showSkeleton: true, isFading: false });
        }
      }
    },
    rows: {
      type: Array,
      value: [{}, {}, {}]
    },
    avatar: {
      type: Boolean,
      value: false
    }
  },
  data: {
    showSkeleton: true,
    isFading: false
  }
});
